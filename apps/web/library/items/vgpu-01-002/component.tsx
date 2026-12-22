'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';

import { CARDS } from './cards';
import { cornerRadius, createLayoutStore, gridFrame } from './layout-store';
import { LiquidCards } from './liquid-cards';
import { createLiquidRenderer } from './renderer';

type GpuStatus = 'unknown' | 'webgpu' | 'fallback';

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

function useElementSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

/** Designed no-WebGPU fallback: the same menu content with a CSS liquid sheen. */
export function LiquidMenuCardsFallback({ animate = true }: { readonly animate?: boolean }) {
  const host = useRef<HTMLDivElement | null>(null);
  const size = useElementSize(host);
  const frame = gridFrame(size.width || 280, size.height || 210, CARDS.length);
  const title = Math.round(Math.min(24, Math.max(11, frame.cardWidth * 0.085)) * 10) / 10;
  const body = Math.round(Math.min(15, Math.max(8.5, frame.cardWidth * 0.052)) * 10) / 10;
  const price = Math.round(Math.min(15, Math.max(10, frame.cardWidth * 0.06)) * 10) / 10;
  const pad = Math.round(Math.min(24, Math.max(8, frame.cardWidth * 0.085)));

  return (
    <div ref={host} className="absolute inset-0 overflow-hidden bg-[#070a12]">
      <style>{`@keyframes vgpu-182-sheen{0%{transform:translateX(-45%) rotate(12deg);opacity:0}18%{opacity:.8}55%{opacity:.45}100%{transform:translateX(185%) rotate(12deg);opacity:0}}`}</style>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(61,111,164,0.32),transparent_36%),radial-gradient(circle_at_74%_30%,rgba(114,78,148,0.26),transparent_38%),linear-gradient(180deg,#101726,#05070d)]" />
      {size.width > 0 ? (
        <div
          className="absolute"
          style={{
            left: frame.left,
            top: frame.top,
            width: frame.width,
            height: frame.height,
            display: 'grid',
            gridTemplateColumns: `repeat(${frame.columns}, ${frame.cardWidth}px)`,
            gridAutoRows: `${frame.cardHeight}px`,
            gap: frame.gap,
          }}
        >
          {CARDS.map((card, index) => (
            <article
              key={card.id}
              tabIndex={0}
              className="group relative overflow-hidden border border-white/12 bg-white/[0.075] text-[#f4f1eb] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_14px_32px_rgba(0,0,0,0.24)] backdrop-blur-md outline-none transition-transform duration-300 ease-out hover:-translate-y-0.5 hover:border-white/24 hover:bg-white/[0.11] focus-visible:-translate-y-0.5 focus-visible:border-white/30 focus-visible:outline-2 focus-visible:outline-white/70"
              style={{
                borderRadius: cornerRadius(frame.cardWidth, frame.cardHeight),
                backgroundImage:
                  index % 2 === 0
                    ? 'linear-gradient(135deg,rgba(87,153,207,0.18),rgba(255,255,255,0.03) 46%,rgba(80,122,178,0.10))'
                    : 'linear-gradient(135deg,rgba(149,101,180,0.17),rgba(255,255,255,0.03) 46%,rgba(117,83,153,0.11))',
              }}
            >
              <span
                className="pointer-events-none absolute -left-1/3 -top-2/3 h-[220%] w-2/3 rotate-12 bg-white/10 blur-xl transition-transform duration-500 group-hover:translate-x-1/2 group-focus-visible:translate-x-1/2"
                style={animate ? { animation: `vgpu-182-sheen 5.2s ease-in-out ${index * 0.48}s infinite` } : undefined}
              />
              <span
                className="absolute flex min-w-0 flex-col [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]"
                style={{ left: pad, right: pad, top: Math.max(7, Math.round(pad * 0.72)), bottom: Math.max(7, Math.round(pad * 0.62)) }}
              >
                <span className="min-w-0 truncate font-semibold tracking-[-0.01em]" style={{ fontSize: title, lineHeight: 1.08 }}>
                  {card.title}
                </span>
                <span
                  className="mt-[0.22em] min-w-0 overflow-hidden text-white/68"
                  style={{ fontSize: body, lineHeight: 1.22, display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2 }}
                >
                  {card.line}
                </span>
                <span className="mt-auto pt-[0.2em] font-medium tabular-nums text-white/88" style={{ fontSize: price, lineHeight: 1 }}>
                  {card.price}
                </span>
              </span>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}


type RendererLease = {
  renderer: ReturnType<typeof createLiquidRenderer>;
  users: number;
  releaseTimer: number | null;
};

// React StrictMode unmounts and remounts effects once in development. Creating
// and destroying two Dawn devices in that synchronous pair can lose Chromium's
// WebGPU instance, so the real device is leased until the final release has
// survived a macrotask.
const rendererLeases = new WeakMap<HTMLCanvasElement, RendererLease>();

function acquireRenderer(
  canvasElement: HTMLCanvasElement,
  create: () => ReturnType<typeof createLiquidRenderer>,
): RendererLease {
  let lease = rendererLeases.get(canvasElement);
  if (!lease) {
    lease = { renderer: create(), users: 0, releaseTimer: null };
    rendererLeases.set(canvasElement, lease);
  }
  if (lease.releaseTimer !== null) {
    window.clearTimeout(lease.releaseTimer);
    lease.releaseTimer = null;
  }
  lease.users += 1;
  return lease;
}

function releaseRenderer(canvasElement: HTMLCanvasElement, lease: RendererLease) {
  lease.users = Math.max(0, lease.users - 1);
  if (lease.users > 0) return;
  lease.releaseTimer = window.setTimeout(() => {
    if (lease.users !== 0) return;
    rendererLeases.delete(canvasElement);
    lease.renderer.dispose();
  }, 80);
}

export function LiquidMenuCards({
  activeId = null,
  reducedMotion,
  forceFallback = false,
}: {
  readonly activeId?: string | null;
  readonly reducedMotion?: boolean;
  readonly forceFallback?: boolean;
}) {
  const host = useRef<HTMLDivElement | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const rendererLease = useRef<RendererLease | null>(null);
  const store = useMemo(() => createLayoutStore(), []);
  const systemReduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const reduced = reducedMotion ?? systemReduced;
  const [status, setStatus] = useState<GpuStatus>('unknown');
  const reportGpuError = useCallback((error: unknown) => {
    setStatus('fallback');
  }, []);
  const reportGpuErrorRef = useRef(reportGpuError);
  useEffect(() => {
    reportGpuErrorRef.current = reportGpuError;
  }, [reportGpuError]);

  useEffect(() => {
    const element = host.current;
    const canvasElement = canvas.current;
    const forced = forceFallback || new URLSearchParams(window.location.search).has('forceFallback');
    if (!element || !canvasElement || forced || !('gpu' in navigator)) {
      setStatus('fallback');
      return;
    }

    let lease: RendererLease | null = null;
    let cancelled = false;
    try {
      lease = acquireRenderer(canvasElement, () =>
        createLiquidRenderer({
          canvas: canvasElement,
          container: element,
          store,
          reducedMotion: reduced,
          onError: (error) => reportGpuErrorRef.current(error),
        }),
      );
      rendererLease.current = lease;
      lease.renderer.ready.then(
        () => {
          if (!cancelled) setStatus('webgpu');
        },
        () => {
          if (!cancelled) setStatus('fallback');
        },
      );
    } catch {
      setStatus('fallback');
    }

    return () => {
      cancelled = true;
      if (lease) {
        if (rendererLease.current === lease) rendererLease.current = null;
        releaseRenderer(canvasElement, lease);
      }
    };
  }, [forceFallback, reduced, store]);

  useEffect(() => {
    rendererLease.current?.renderer.wake();
  }, [activeId]);

  if (status === 'fallback') return <LiquidMenuCardsFallback animate={!reduced} />;

  return (
    <div ref={host} className="absolute inset-0 overflow-hidden bg-[#070a12]">
      <canvas ref={canvas} className="absolute inset-0 z-0 h-full w-full" aria-hidden="true" />
      <LiquidCards store={store} activeId={activeId} />
    </div>
  );
}

export default LiquidMenuCards;
