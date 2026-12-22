'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

import './assets';
import './honey-pour.css';
import type {} from './fallback.webp';
import type {} from './NOTICE.md';
import { mountHoneyPour } from './mount';

const fallbackUrl = new URL('./fallback.webp', import.meta.url).href;

export interface HoneyPourProps {
  /** Pour speed inherited from the upstream example. 1 is the authored speed. */
  rate?: number;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}

const defaultLabel = 'Honey pancakes. Drag or use left and right to move the pour; scroll or use up and down to zoom.';

export function HoneyPour({ rate = 1, ariaLabel = defaultLabel, className, style }: HoneyPourProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reducedStandalone, setReducedStandalone] = useState(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedStandalone(media.matches && !root.closest('[data-preview-item]'));
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedStandalone) return undefined;
    setStatus('loading');
    return mountHoneyPour(canvas, {
      rate,
      onReady: () => setStatus('ready'),
      onError: (error) => {
        setErrorText(error instanceof Error ? error.message : String(error));
        setStatus('fallback');
      },
    });
  }, [rate, reducedStandalone]);

  const live = status === 'ready' && !reducedStandalone;

  return (
    <div
      ref={rootRef}
      className={`relative h-full w-full overflow-hidden bg-paper ${className ?? ''}`}
      style={style}
      data-honey-status={reducedStandalone ? 'reduced-still' : status}
      data-honey-error={errorText || undefined}
    >
      <img
        src={fallbackUrl}
        alt=""
        draggable={false}
        className={`absolute inset-0 h-full w-full object-cover ${!reducedStandalone && status !== 'ready' ? 'honey-fallback-motion' : ''}`}
      />
      {!reducedStandalone && (
        <canvas
          ref={canvasRef}
          tabIndex={0}
          aria-label={ariaLabel}
          className={`absolute inset-0 block h-full w-full touch-none outline-none transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink ${
            live ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      {status === 'fallback' && !reducedStandalone && (
        <span className="sr-only">WebGPU is unavailable, so a still image of honey pouring over pancakes is shown.</span>
      )}
      {reducedStandalone && (
        <span className="sr-only">A still image of honey pouring over pancakes is shown because reduced motion is enabled.</span>
      )}
    </div>
  );
}

export default HoneyPour;
