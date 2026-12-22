"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import SiblingFocusNav from "./component";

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

  useEffect(() => {
    if (reduced !== false) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;

    let cancelled = false;
    const timers = [
      window.setTimeout(() => {
        if (!cancelled) root.querySelectorAll<HTMLAnchorElement>("a")[1]?.focus();
      }, 550),
      window.setTimeout(() => {
        if (!cancelled) root.querySelectorAll<HTMLAnchorElement>("a")[2]?.focus();
      }, 3300),
    ];
    const stop = (event: Event) => {
      if (!event.isTrusted) return;
      cancelled = true;
      for (const timer of timers) window.clearTimeout(timer);
    };
    root.addEventListener("pointerdown", stop, true);
    root.addEventListener("keydown", stop, true);
    return () => {
      cancelled = true;
      for (const timer of timers) window.clearTimeout(timer);
      root.removeEventListener("pointerdown", stop, true);
      root.removeEventListener("keydown", stop, true);
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className={`@container flex h-full w-full items-center justify-center overflow-hidden bg-paper text-ink ${reduced ? "is-reduced" : ""}`}>
      <style>{`
        .shelf nav:has(> a:hover) > a:not(:hover),
        .shelf nav:has(> a:focus-visible) > a:not(:focus-visible) {
          opacity: 0.55;
        }
        .is-reduced .shelf nav:has(> a:hover) > a:not(:hover),
        .is-reduced .shelf nav:has(> a:focus-visible) > a:not(:focus-visible) {
          opacity: 1;
        }
        .is-reduced .shelf nav > a:hover,
        .is-reduced .shelf nav > a:focus-visible {
          color: var(--color-steel);
        }
        .shelf nav > a:not(:last-child) {
          padding-inline-end: 4cqw;
        }
      `}</style>
      <div className="shelf w-[92cqw] px-[4cqw] py-[2cqw] text-center">
        <div className="flex justify-center">
          {reduced !== null ? (
            <SiblingFocusNav aria-label="Restaurant sections" mode="opacity">
              <SiblingFocusNav.Link
                href="#menu"
                className="min-h-[8cqw] items-center text-[5.2cqw] font-semibold leading-none outline-none focus-visible:ring-2 focus-visible:ring-ink"
              >
                Menu
              </SiblingFocusNav.Link>
              <SiblingFocusNav.Link
                href="#hours"
                className="min-h-[8cqw] items-center text-[5.2cqw] font-semibold leading-none outline-none focus-visible:ring-2 focus-visible:ring-ink"
              >
                Hours
              </SiblingFocusNav.Link>
              <SiblingFocusNav.Link
                href="#bookings"
                className="min-h-[8cqw] items-center text-[5.2cqw] font-semibold leading-none outline-none focus-visible:ring-2 focus-visible:ring-ink"
              >
                Bookings
              </SiblingFocusNav.Link>
            </SiblingFocusNav>
          ) : null}
        </div>
        <p className="mt-[1cqw] text-[4cqw] leading-tight text-steel">Open 12:00 to 23:00 · 000 000 0000</p>
      </div>
    </div>
  );
}
