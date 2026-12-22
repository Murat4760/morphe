'use client';

import { useEffect, useRef, useState } from 'react';

import { CARDS } from './cards';
import LiquidMenuCards, { LiquidMenuCardsFallback } from './component';

function useReducedMotionQuery(): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setMatches(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return matches;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const reducedQuery = useReducedMotionQuery();
  const [insidePreview, setInsidePreview] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(CARDS[0]?.id ?? null);

  useEffect(() => {
    setInsidePreview(Boolean(rootRef.current?.closest('[data-preview-item]')));
  }, []);

  const reducedFrame = reducedQuery && !insidePreview;

  useEffect(() => {
    if (reducedFrame) return;
    let index = 0;
    const interval = window.setInterval(() => {
      index = (index + 1) % CARDS.length;
      setActiveId(CARDS[index]?.id ?? null);
    }, 2100);
    return () => window.clearInterval(interval);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden bg-[#070a12]">
      {reducedFrame ? <LiquidMenuCardsFallback animate={false} /> : <LiquidMenuCards activeId={activeId} reducedMotion={false} />}
    </div>
  );
}
