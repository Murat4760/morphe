'use client';

// Browser runtime for the liquid menu cards. This keeps the upstream example's
// Motion/postRender synchronisation, DOM sampling, dynamics and light model,
// but replaces its lil-gui panel and autoplay script with a bounded library
// runtime: DPR <= 2, rendering only while visible and recently active, and GPU
// disposal on unmount.

import { cancelFrame, frame as motionFrame, frameData } from 'motion';
import { clock, frame, init, surface, type Gpu, type Surface } from 'vgpu';

import { CARD_BY_ID } from './cards';
import { clamp, createDynamics, type CardSample, type Dynamics } from './liquid-dynamics';
import { createPipeline, type LiquidPipeline } from './liquid-pipeline';
import type { LayoutStore } from './layout-store';

const MAX_DPR = 2;
const LIGHT_HEIGHT = 380;
const AMBIENT_MS = 10500;
const INTERACTION_MS = 2600;

export interface LiquidRendererOptions {
  readonly canvas: HTMLCanvasElement;
  readonly container: HTMLElement;
  readonly store: LayoutStore;
  readonly reducedMotion: boolean;
  readonly onError?: (error: unknown) => void;
}

export interface LiquidRenderer {
  readonly ready: Promise<void>;
  wake(durationMs?: number): void;
  dispose(): void;
}

function bestEffort(cleanup: () => void): void {
  try {
    cleanup();
  } catch {
    // Teardown must run to completion even when one step throws.
  }
}

/** Reads every mounted card as the liquid sees it: centre, unrotated size and motion values. */
export function sampleCards(store: LayoutStore, origin: { left: number; top: number }): CardSample[] {
  const samples: CardSample[] = [];
  for (const handle of store.handles()) {
    const rect = handle.element?.getBoundingClientRect();
    if (!rect || rect.width < 1 || rect.height < 1) continue;
    const rotation = (handle.rotate.get() * Math.PI) / 180;
    // The rect is the rotated card's bounding box; undo the rotation to recover its size.
    const c = Math.abs(Math.cos(rotation));
    const s = Math.abs(Math.sin(rotation));
    const det = c * c - s * s;
    let width = rect.width;
    let height = rect.height;
    if (det > 0.3) {
      width = Math.max(1, (rect.width * c - rect.height * s) / det);
      height = Math.max(1, (rect.height * c - rect.width * s) / det);
    }
    samples.push({
      id: handle.id,
      layer: handle.layer,
      cx: rect.left - origin.left + rect.width / 2,
      cy: rect.top - origin.top + rect.height / 2,
      hw: width / 2,
      hh: height / 2,
      rotation,
      offsetX: handle.x.get(),
      offsetY: handle.y.get(),
      scale: handle.scale.get(),
      hue: CARD_BY_ID.get(handle.id)?.hue ?? 0,
      present: handle.present,
      hovered: handle.hovered,
      lifted: false,
    });
  }
  return samples;
}

export function createLiquidRenderer({ canvas, container, store, reducedMotion, onError }: LiquidRendererOptions): LiquidRenderer {
  let disposed = false;
  let gpu: Gpu | undefined;
  let output: Surface | undefined;
  let pipeline: LiquidPipeline | undefined;
  let dynamics: Dynamics | undefined;
  let unsubscribeGpuError: (() => void) | undefined;
  let ticking = false;
  let initialized = false;
  let visible = true;
  let activeUntil = 0;

  let time = 0;
  let origin = { left: 0, top: 0, width: 0, height: 0 };
  let pointer: { x: number; y: number } | null = null;
  let pointerIdle = Number.POSITIVE_INFINITY;
  const light = { x: 0, y: 0, placed: false };

  const fail = (error: unknown) => {
    if (!disposed) onError?.(error);
  };

  const wake = (durationMs = INTERACTION_MS) => {
    if (disposed) return;
    activeUntil = Math.max(activeUntil, performance.now() + durationMs);
    start();
  };

  const onPointerMove = (event: PointerEvent) => {
    pointer = { x: event.clientX - origin.left, y: event.clientY - origin.top };
    pointerIdle = 0;
    wake();
  };
  const onPointerLeave = () => {
    pointer = null;
  };
  const onInteraction = () => wake();

  const updateLight = (dt: number) => {
    pointerIdle += dt;
    const { width, height } = origin;
    // Without a pointer the key light drifts slowly across the top of the room.
    const orbit = time * (reducedMotion ? 0.08 : 0.22);
    let tx = width * (0.5 + 0.34 * Math.cos(orbit));
    let ty = height * (0.24 + 0.12 * Math.sin(orbit * 1.7));
    if (pointer && pointerIdle < 4) {
      tx = pointer.x;
      ty = pointer.y;
    }
    if (!light.placed) {
      light.x = tx;
      light.y = ty;
      light.placed = true;
    }
    const follow = 1 - Math.exp(-dt / (pointer ? 0.09 : 0.6));
    light.x += (tx - light.x) * follow;
    light.y += (ty - light.y) * follow;
  };

  const interactionActive = () => {
    const active = document.activeElement;
    return (
      container.matches(':hover') ||
      container.matches(':active') ||
      active instanceof Node && container.contains(active)
    );
  };

  const render = () => {
    if (disposed || !gpu || !output || !pipeline || !dynamics) return;
    const dt = clamp(frameData.delta, 0, 50) / 1000;
    clock(gpu).advance(dt);
    time += dt;

    const rect = canvas.getBoundingClientRect();
    // The canvas changed size: every card moved for layout reasons, not motion.
    const resized = rect.width !== origin.width || rect.height !== origin.height;
    origin = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
    if (origin.width < 1 || origin.height < 1) return;

    updateLight(dt);
    const liquid = dynamics.update(sampleCards(store, origin), dt, [origin.width, origin.height], resized);
    pipeline.update({ liquid, light: [light.x, light.y, LIGHT_HEIGHT], dim: 0 });
    const target = output;
    const chain = pipeline;
    frame(gpu, (currentFrame) => chain.encode(currentFrame, target));
  };

  function tick() {
    try {
      render();
      if (performance.now() >= activeUntil && !interactionActive()) stop();
    } catch (error) {
      fail(error);
      dispose();
    }
  }

  function start() {
    if (ticking || disposed || !initialized || !visible || document.hidden) return;
    ticking = true;
    motionFrame.postRender(tick, true);
  }

  function stop() {
    if (!ticking) return;
    cancelFrame(tick);
    ticking = false;
  }

  const intersection = typeof IntersectionObserver === 'undefined'
    ? null
    : new IntersectionObserver(
        ([entry]) => {
          visible = Boolean(entry?.isIntersecting);
          if (visible) wake(900);
          else stop();
        },
        { threshold: 0.04 },
      );
  intersection?.observe(container);

  const resize = typeof ResizeObserver === 'undefined'
    ? null
    : new ResizeObserver(() => wake(500));
  resize?.observe(container);

  const onVisibility = () => {
    if (document.hidden) stop();
    else wake(700);
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    for (const cleanup of [
      stop,
      () => intersection?.disconnect(),
      () => resize?.disconnect(),
      () => document.removeEventListener('visibilitychange', onVisibility),
      () => {
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerleave', onPointerLeave);
        container.removeEventListener('pointerdown', onInteraction);
        container.removeEventListener('focusin', onInteraction);
        container.removeEventListener('keydown', onInteraction);
      },
      () => unsubscribeGpuError?.(),
      // vgpu's Gpu owner releases registered surfaces, resources, schedulers and the device.
      () => gpu?.dispose(),
    ]) {
      bestEffort(cleanup);
    }
  };

  const initialize = async () => {
    if (!('gpu' in navigator)) throw new Error('WebGPU is not available in this browser');
    const nextGpu = await init();
    if (disposed) {
      nextGpu.dispose();
      return;
    }
    gpu = nextGpu;
    unsubscribeGpuError = gpu.onError(fail);
    void gpu.lost.then((info) => {
      if (!disposed) fail(new Error(`WebGPU device lost (${info.reason}): ${info.message}`));
    });
    output = surface(gpu, canvas, { dpr: [1, MAX_DPR] });
    dynamics = createDynamics({ smoothness: 1, reducedMotion });
    pipeline = createPipeline(gpu, output.size, output.dpr);
    await pipeline.prewarm(output);
    if (disposed) return;

    const chain = pipeline;
    output.onResize(({ width, height, dpr }) => chain.resize([width, height], dpr));
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave);
    container.addEventListener('pointerdown', onInteraction, { passive: true });
    container.addEventListener('focusin', onInteraction);
    container.addEventListener('keydown', onInteraction);
    document.addEventListener('visibilitychange', onVisibility);

    initialized = true;
    wake(reducedMotion ? 700 : AMBIENT_MS);
  };

  const ready = initialize().catch((error: unknown) => {
    fail(error);
    dispose();
    throw error;
  });

  return { ready, wake, dispose };
}
