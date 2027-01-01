"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import "./dumbwaiter-to-top.css";

export type DumbwaiterHandle = {
  scrollToTop: () => void;
  scrollToProgress: (progress: number) => void;
  scrollToSelector: (selector: string) => void;
};

type DumbwaiterToTopProps = {
  children: ReactNode;
  reducedMotion?: boolean;
  className?: string;
};

const DumbwaiterToTop = forwardRef<DumbwaiterHandle, DumbwaiterToTopProps>(function DumbwaiterToTop({
  children,
  reducedMotion = false,
  className = "",
}, ref) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const goingHomeRef = useRef(false);

  const readProgress = () => {
    const el = scrollRef.current;
    if (!el) return 0;
    const room = Math.max(1, el.scrollHeight - el.clientHeight);
    return Math.max(0, Math.min(1, el.scrollTop / room));
  };

  const setDoorOpen = (nextOpen: boolean) => {
    openRef.current = nextOpen;
    setOpen(nextOpen);
  };

  const finishAtTop = () => {
    window.clearTimeout(closeTimerRef.current);
    setDoorOpen(true);
    goingHomeRef.current = false;
    closeTimerRef.current = window.setTimeout(() => setDoorOpen(false), 1500);
  };

  const scrollToTop = () => {
    const el = scrollRef.current;
    if (!el) return;
    goingHomeRef.current = true;
    setDoorOpen(false);
    if (reducedMotion) {
      el.scrollTop = 0;
      finishAtTop();
    } else if (el.scrollTop <= 1) {
      finishAtTop();
    } else {
      el.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const scrollToProgress = (nextProgress: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const room = Math.max(0, el.scrollHeight - el.clientHeight);
    el.scrollTo({ top: room * Math.max(0, Math.min(1, nextProgress)), behavior: reducedMotion ? "auto" : "smooth" });
  };

  const scrollToSelector = (selector: string) => {
    const el = scrollRef.current;
    const target = el?.querySelector<HTMLElement>(selector);
    if (!el || !target) return;
    el.scrollTo({ top: Math.max(0, target.offsetTop - 8), behavior: reducedMotion ? "auto" : "smooth" });
  };

  useImperativeHandle(ref, () => ({ scrollToTop, scrollToProgress, scrollToSelector }));

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const update = () => {
      const next = readProgress();
      setProgress(next);
      if (!goingHomeRef.current && openRef.current && el.scrollTop > 1) setDoorOpen(false);
      if (goingHomeRef.current && el.scrollTop <= 1) finishAtTop();
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      el.removeEventListener("scroll", update);
      window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const liftProgress = reducedMotion ? 0 : progress;

  return (
    <section className={`dwt ${className}`.trim()} data-motion={reducedMotion ? "reduced" : "full"} aria-label="Menu with a dumbwaiter back to top">
      <div className="dwt-scroll" ref={scrollRef} tabIndex={0} aria-label="Menu page content">
        {children}
      </div>
      <div className="dwt-rail" aria-hidden={false}>
        <div className="dwt-shaft" aria-hidden="true">
          <div className="dwt-cable" />
          <div className="dwt-lift" data-open={open} style={{ top: `${liftProgress * 64}%` }}>
            <div className="dwt-door dwt-door-left" />
            <div className="dwt-door dwt-door-right" />
            <div className="dwt-tray" />
          </div>
        </div>
        <button type="button" className="dwt-bell" aria-label="Back to top" onClick={scrollToTop}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 4a6 6 0 0 0-6 6v3.2L4 16v1h16v-1l-2-2.8V10a6 6 0 0 0-6-6Z" fill="currentColor" />
            <path d="M9.5 18a2.5 2.5 0 0 0 5 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </section>
  );
});

export default DumbwaiterToTop;
