import {
  clock,
  frame,
  frameLoop,
  init,
  surface,
  type FrameLoopHandle,
  type Gpu,
  type Surface,
} from 'vgpu';

import { createBreakfast, defaults } from './scene';

export interface HoneyPourMountOptions {
  /** Pour rate inherited from the upstream controls: 1 is the authored speed. */
  readonly rate?: number;
  readonly onReady?: () => void;
  readonly onError?: (error: unknown) => void;
}

type Breakfast = Awaited<ReturnType<typeof createBreakfast>>;

const requiredLimits = { maxStorageBuffersInVertexStage: 2 };
type NavigatorWithGpu = Navigator & { readonly gpu?: unknown };

/** Browser host adapted from the upstream live.ts mountScene helper, without its docs GUI. */
export function mountHoneyPour(canvas: HTMLCanvasElement, options: HoneyPourMountOptions = {}) {
  const events = new AbortController();
  const { signal } = events;
  const camera = { ...defaults, rate: options.rate ?? defaults.rate };
  let gpu: Gpu | undefined;
  let output: Surface | undefined;
  let scene: Breakfast | undefined;
  let ticks: ReturnType<typeof clock> | undefined;
  let loop: FrameLoopHandle | undefined;
  let visible = true;
  let wakeUntil = 0;
  let failed = false;

  const stopLoop = () => {
    loop?.stop();
    loop = undefined;
  };

  const dispose = () => {
    events.abort();
    stopLoop();
    gpu?.dispose();
    gpu = undefined;
  };

  const fail = (error: unknown) => {
    if (failed || signal.aborted) return;
    failed = true;
    options.onError?.(error);
    queueMicrotask(() => {
      if (!signal.aborted) dispose();
    });
  };

  const encodeOnce = (dt: number) => {
    if (!gpu || !output || !scene || failed) return;
    if (!output.size[0] || !output.size[1]) return;
    try {
      frame(gpu, (f) => scene!.encode(f, output!, dt, camera));
    } catch (error) {
      fail(error);
    }
  };

  const canRun = () => visible && !document.hidden && !failed;

  const startLoop = () => {
    if (loop || !gpu || !output || !scene || !ticks || !canRun()) return;
    try {
      loop = frameLoop(gpu, (f) => {
        try {
          if (output!.size[0] && output!.size[1] && !document.hidden) {
            scene!.encode(f, output!, Math.min(0.05, ticks!.deltaTime), camera);
          }
          if (!canRun() || (!scene!.active() && performance.now() >= wakeUntil)) stopLoop();
        } catch (error) {
          fail(error);
        }
      });
    } catch (error) {
      fail(error);
    }
  };

  const syncVisibility = () => {
    if (!canRun()) {
      stopLoop();
      return;
    }
    if (scene) {
      encodeOnce(0);
      startLoop();
    }
  };

  const wake = (milliseconds = 1200) => {
    wakeUntil = Math.max(wakeUntil, performance.now() + milliseconds);
    if (!canRun()) return;
    if (!loop) encodeOnce(0);
    startLoop();
  };

  const observer =
    typeof IntersectionObserver === 'undefined'
      ? undefined
      : new IntersectionObserver(
          (entries) => {
            visible = entries[0]?.isIntersecting ?? true;
            syncVisibility();
          },
          { threshold: 0.05 }
        );
  observer?.observe(canvas);

  const resizeObserver =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => {
          if (scene && canRun()) wake(350);
        });
  resizeObserver?.observe(canvas);

  document.addEventListener('visibilitychange', syncVisibility, { signal });

  async function start() {
    if (!(navigator as NavigatorWithGpu).gpu) throw new Error('WebGPU is not available in this browser.');
    const device = await init({ requiredLimits });
    if (signal.aborted) {
      device.dispose();
      return;
    }
    gpu = device;
    void device.lost.then((info) => {
      if (!signal.aborted) fail(new Error(`Honey pour WebGPU device lost: ${info.message}`));
    });
    output = surface(device, canvas, { dpr: 1 });
    const breakfast = await createBreakfast(device, output);
    if (signal.aborted) {
      breakfast.dispose();
      return;
    }
    scene = breakfast;
    ticks = clock(device);

    const zoom = (amount: number) => {
      camera.zoom = Math.max(0.65, Math.min(2.6, camera.zoom * Math.exp(amount)));
    };
    let x = 0;
    canvas.addEventListener(
      'pointerdown',
      (event) => {
        canvas.setPointerCapture(event.pointerId);
        x = event.clientX;
        wake();
      },
      { signal }
    );
    canvas.addEventListener(
      'pointermove',
      (event) => {
        if (!canvas.hasPointerCapture(event.pointerId)) return;
        camera.yaw += ((x - event.clientX) * 3) / Math.max(canvas.clientWidth, 1);
        x = event.clientX;
        wake();
      },
      { signal }
    );
    canvas.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        zoom(-event.deltaY * 0.001);
        wake();
      },
      { signal, passive: false }
    );
    canvas.addEventListener(
      'keydown',
      (event) => {
        switch (event.key) {
          case 'ArrowLeft':
            camera.yaw -= 0.1;
            break;
          case 'ArrowRight':
            camera.yaw += 0.1;
            break;
          case 'ArrowUp':
            zoom(0.1);
            break;
          case 'ArrowDown':
            zoom(-0.1);
            break;
          default:
            return;
        }
        event.preventDefault();
        wake();
      },
      { signal }
    );

    encodeOnce(0);
    options.onReady?.();
    startLoop();
  }

  // React StrictMode unmounts and remounts the first effect synchronously in development.
  // Defer the heavy device allocation so that first, already-cancelled mount never starts it.
  const startTimer = setTimeout(() => {
    void start().catch((error) => {
      if (!signal.aborted) fail(error);
    });
  }, 0);

  return () => {
    clearTimeout(startTimer);
    observer?.disconnect();
    resizeObserver?.disconnect();
    dispose();
  };
}
