'use client';

import { useEffect, useRef, useState } from 'react';
import { effect, frame, init, sampler, surface, target, texture } from 'vgpu';
import type { Gpu, Surface, Target } from 'vgpu';

import { filmicToneCurvesHableUniform } from './filmic-tone-curves';
import { createPyramidBloom, type PyramidBloom } from './pyramid-bloom';
import { developShader, finishShader } from './shaders';

export interface FoodPhotoFinishProps {
  src?: string;
  alt?: string;
  compare?: boolean;
  initialSplit?: number;
  className?: string;
}

type Engine = 'loading' | 'webgpu' | 'fallback';

type RendererResources = {
  gpu: Gpu;
  view: Surface;
  scene: Target;
  graded: Target;
  bloom: PyramidBloom;
  render: () => void;
};

const DEFAULT_SRC = '/library/samples/02.webp';
const EXPOSURE = 2.0;
const HIGHLIGHT_GAIN = 0.34;
const BLOOM_INTENSITY = 0.05;
const SATURATION = 1.16;
const WARMTH = 0.008;

export default function FoodPhotoFinish({
  src = DEFAULT_SRC,
  alt = 'Baked fish with lemon and tomato, finished with a filmic restaurant photo grade',
  compare = false,
  initialSplit = 0.62,
  className = '',
}: FoodPhotoFinishProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const resourcesRef = useRef<RendererResources | null>(null);
  const visibleRef = useRef(true);
  const splitRef = useRef(initialSplit);
  const compareRef = useRef(compare);
  const cancelRevealRef = useRef(false);
  const [engine, setEngine] = useState<Engine>('loading');
  const [split, setSplit] = useState(initialSplit);
  const [comparing, setComparing] = useState(compare);

  useEffect(() => {
    splitRef.current = split;
    compareRef.current = comparing;
    resourcesRef.current?.render();
  }, [split, comparing]);

  useEffect(() => {
    setComparing(compare);
  }, [compare]);

  useEffect(() => {
    if (!comparing) return;
    const root = hostRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches && !root?.closest('[data-preview-item]');
    if (reduced) return;
    cancelRevealRef.current = false;
    const duration = 10_000;
    let startTime: number | undefined;
    let animation = 0;
    const tick = (now: number) => {
      if (cancelRevealRef.current) return;
      startTime ??= now;
      const progress = Math.min(1, (now - startTime) / duration);
      const envelope = 1 - progress;
      setSplit(initialSplit + Math.sin(progress * Math.PI * 4) * 0.38 * envelope);
      if (progress < 1) animation = window.requestAnimationFrame(tick);
      else setSplit(initialSplit);
    };
    animation = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animation);
  }, [comparing, initialSplit]);

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    async function start() {
      const canvas = canvasRef.current;
      const host = hostRef.current;
      if (!canvas || !host) return;
      if (!('gpu' in navigator)) {
        if (!cancelled) setEngine('fallback');
        return;
      }

      let gpu: Gpu | undefined;
      try {
        gpu = await init({ powerPreference: 'low-power', label: 'food-photo-finish' });
        const releaseErrorListener = gpu.onError(() => {
          if (!cancelled) setEngine('fallback');
        });
        void gpu.lost.then(() => {
          if (!cancelled) setEngine('fallback');
        });
        if (cancelled) {
          releaseErrorListener();
          gpu.dispose();
          return;
        }

        const response = await fetch(src);
        if (!response.ok) throw new Error(`Food photo ${src} returned HTTP ${response.status}.`);
        const bitmap = await createImageBitmap(await response.blob());
        if (cancelled) {
          bitmap.close();
          gpu.dispose();
          return;
        }

        const view = surface(gpu, canvas, { dpr: [1, 2], label: 'food-photo-finish-surface' });
        const photo = texture(gpu, {
          kind: '2d',
          size: [bitmap.width, bitmap.height],
          format: 'rgba8unorm',
          usage: ['texture_binding', 'copy_dst', 'render_attachment'],
          label: 'food-photo-finish-photo',
        });
        const inputAspect = bitmap.width / bitmap.height;
        gpu.gpu.queue.copyExternalImageToTexture(
          { source: bitmap },
          { texture: photo.gpu },
          [bitmap.width, bitmap.height],
        );
        bitmap.close();

        const initialSize = [Math.max(2, view.size[0]), Math.max(2, view.size[1])] as const;
        const scene = target(gpu, { size: initialSize, format: 'rgba16float', label: 'food-photo-finish-scene' });
        const graded = target(gpu, { size: initialSize, format: 'rgba16float', label: 'food-photo-finish-graded' });
        const bloom = createPyramidBloom(gpu, {
          size: initialSize,
          intensity: BLOOM_INTENSITY,
          fireflySuppression: true,
        });
        const photoSampler = sampler(gpu, {
          minFilter: 'linear',
          magFilter: 'linear',
          addressModeU: 'clamp-to-edge',
          addressModeV: 'clamp-to-edge',
        });
        const develop = effect(gpu, developShader, {
          label: 'food-photo-finish-develop',
          set: {
            photo,
            samp: photoSampler,
            params: {
              exposure: EXPOSURE,
              inputAspect: inputAspect,
              outputAspect: initialSize[0] / initialSize[1],
              highlightGain: HIGHLIGHT_GAIN,
            },
          },
        });
        develop.compileSync(scene);
        const finish = effect(gpu, finishShader, {
          label: 'food-photo-finish-finish',
          set: {
            graded,
            samp: photoSampler,
            photo,
            finish: { crop: [inputAspect, initialSize[0] / initialSize[1], -1, 0], grade: [SATURATION, WARMTH, 0, 0] },
            curve: filmicToneCurvesHableUniform(),
          },
        });

        finish.compileSync(view);

        const render = () => {
          if (cancelled || !visibleRef.current || gpu?.disposed) return;
          try {
            frame(gpu!, (current) => {
              const width = Math.max(2, view.size[0]);
              const height = Math.max(2, view.size[1]);
              const outputAspect = width / height;
              if (scene.size[0] !== width || scene.size[1] !== height) {
                scene.resize([width, height]);
                graded.resize([width, height]);
                bloom.resize([width, height]);
              }
              develop.set({
                params: {
                  exposure: EXPOSURE,
                  inputAspect: inputAspect,
                  outputAspect,
                  highlightGain: HIGHLIGHT_GAIN,
                },
              });
              finish.set({
                finish: {
                  crop: [
                    inputAspect,
                    outputAspect,
                    compareRef.current ? splitRef.current : -1,
                    compareRef.current ? 1 : 0,
                  ],
                  grade: [SATURATION, WARMTH, 0, 0],
                },
              });
              current.pass(scene, develop);
              bloom.encode(current, scene, graded);
              current.pass(view, finish);
            });
            if (!cancelled) setEngine('webgpu');
          } catch (error) {
            if (!cancelled) {
              console.warn('Food photo finish fell back to CSS grading:', error);
              setEngine('fallback');
            }
          }
        };

        const intersection = new IntersectionObserver(([entry]) => {
          visibleRef.current = Boolean(entry?.isIntersecting);
          if (visibleRef.current) render();
        });
        intersection.observe(host);
        const resize = new ResizeObserver(() => render());
        resize.observe(host);

        resourcesRef.current = { gpu, view, scene, graded, bloom, render };
        render();
        cleanup = () => {
          intersection.disconnect();
          resize.disconnect();
          resourcesRef.current = null;
          releaseErrorListener();
          gpu?.dispose();
        };
      } catch (error) {
        console.warn('Food photo finish fell back to CSS grading:', error);
        gpu?.dispose();
        if (!cancelled) setEngine('fallback');
      }
    }

    const id = window.requestAnimationFrame(() => {
      void start();
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(id);
      cleanup?.();
    };
  }, [src]);

  const updateSplit = (clientX: number) => {
    const host = hostRef.current;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    setSplit(Math.min(0.92, Math.max(0.08, (clientX - rect.left) / rect.width)));
  };

  const fallbackFilter = 'saturate(1.09) contrast(1.07) brightness(1.025) sepia(0.055)';
  const useGpu = engine === 'webgpu';

  return (
    <div ref={hostRef} className={`relative h-full w-full overflow-hidden bg-[#17120d] ${className}`}>
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
        style={{ filter: fallbackFilter, opacity: useGpu ? 0 : 1 }}
        aria-hidden={useGpu || undefined}
        draggable={false}
      />
      {!useGpu && comparing ? (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ clipPath: `inset(0 ${(1 - split) * 100}% 0 0)` }}
          draggable={false}
        />
      ) : null}
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: useGpu ? 0 : 1,
          background:
            'radial-gradient(circle at 68% 24%, rgba(255,222,154,0.20), transparent 28%), linear-gradient(180deg, rgba(80,38,12,0) 58%, rgba(45,20,8,0.15))',
          clipPath: comparing ? `inset(0 0 0 ${split * 100}%)` : undefined,
          mixBlendMode: 'screen',
        }}
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full transition-opacity duration-300"
        style={{ opacity: useGpu ? 1 : 0 }}
        role="img"
        aria-label={alt}
      />
      {comparing ? (
        <>
          <div aria-hidden="true" className="absolute inset-y-0 w-px bg-white/80 shadow-[0_0_0_1px_rgba(0,0,0,0.28)]" style={{ left: `${split * 100}%` }} />
          <button
            type="button"
            aria-label="Drag to compare the original and finished photo"
            role="slider"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(split * 100)}
            aria-valuetext={`${Math.round(split * 100)} percent original photo`}
            className="absolute top-1/2 z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center rounded-full border border-white/70 bg-black/45 text-[11px] font-semibold text-white shadow-lg backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            style={{ left: `${split * 100}%` }}
            onPointerDown={(event) => {
              cancelRevealRef.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
              updateSplit(event.clientX);
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) updateSplit(event.clientX);
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') cancelRevealRef.current = true;
              if (event.key === 'ArrowLeft') setSplit((value) => Math.max(0.08, value - 0.04));
              if (event.key === 'ArrowRight') setSplit((value) => Math.min(0.92, value + 0.04));
            }}
          >
            ↔
          </button>
          <span className="absolute left-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white/90 backdrop-blur-sm">
            Before
          </span>
          <span className="absolute right-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white/90 backdrop-blur-sm">
            After
          </span>
        </>
      ) : null}
      {engine === 'fallback' ? <span className="sr-only">WebGPU is unavailable, so this photo uses a close CSS colour grade.</span> : null}
    </div>
  );
}
