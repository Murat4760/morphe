"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import TapReveal from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [revealed, setRevealed] = useState(false);
  const autoRevealTimerRef = useRef<number | null>(null);
  const autoRevealDoneRef = useRef(false);
  const visitorControlRef = useRef(false);

  const cancelAutoReveal = () => {
    const timer = autoRevealTimerRef.current;
    if (timer === null) return;
    window.clearTimeout(timer);
    autoRevealTimerRef.current = null;
  };

  useEffect(() => {
    if (reduced !== false || autoRevealDoneRef.current || visitorControlRef.current) return undefined;
    const timer = window.setTimeout(() => {
      autoRevealTimerRef.current = null;
      autoRevealDoneRef.current = true;
      setRevealed(true);
    }, 2200);
    autoRevealTimerRef.current = timer;
    return () => {
      if (autoRevealTimerRef.current === timer) autoRevealTimerRef.current = null;
      window.clearTimeout(timer);
    };
  }, [reduced]);

  const handleRevealedChange = (next: boolean) => {
    visitorControlRef.current = true;
    cancelAutoReveal();
    setRevealed(next);
  };

  const shown = reduced ? true : revealed;

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .tap-demo-card {
          --tap-reveal-1: #eef0ec;
          --tap-reveal-2: #e4e8e1;
          --tap-reveal-3: #d8ddd4;
          --tap-reveal-twinkle: #c9cec8;
          --tap-reveal-flash: #14181a;
          width: 78cqw;
          border-color: var(--color-rail) !important;
          background: var(--color-white) !important;
          color: var(--color-ink) !important;
        }
        .tap-demo-content {
          padding: 4cqw !important;
        }
        .tap-demo-kicker {
          margin: 0;
          color: var(--color-steel);
          font-size: 3.7cqw;
          font-weight: 700;
          letter-spacing: .07em;
          line-height: 1.1;
          text-transform: uppercase;
        }
        .tap-demo-title {
          margin: 1.2cqw 0 0;
          color: var(--color-ink);
          font-family: var(--font-display);
          font-size: 6.1cqw;
          font-weight: 800;
          letter-spacing: -.02em;
          line-height: 1.02;
        }
        .tap-demo-copy {
          margin: 1.5cqw 0 0;
          color: var(--color-steel);
          font-size: 4.1cqw;
          font-weight: 600;
          line-height: 1.18;
        }
        .tap-demo-note {
          margin: 1cqw 0 0;
          color: var(--color-steel);
          font-size: 3.7cqw;
          line-height: 1.18;
        }
        .tap-demo-label {
          font-size: 4cqw !important;
          line-height: 1 !important;
        }
      `}</style>
      <div className="pt-[4cqw]">
        {reduced !== null && (
          <TapReveal
            revealed={shown}
            onRevealedChange={handleRevealedChange}
            duration={1200}
            cellSize={7}
            className="tap-demo-card"
            contentClassName="tap-demo-content"
            label={<span className="tap-demo-label">Tap to reveal</span>}
          >
            <div>
              <p className="tap-demo-kicker">Tonight’s hidden plate</p>
              <h2 className="tap-demo-title">Wood-fired sea bass</h2>
              <p className="tap-demo-copy">Lemon, herbs and grilled greens · £18</p>
              <p className="tap-demo-note">Available after 18:00 while it lasts.</p>
            </div>
          </TapReveal>
        )}
      </div>
    </div>
  );
}
