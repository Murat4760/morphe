"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { SplitButton, type SplitItem } from "./component";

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

const clockIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const guestsIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
    <circle cx="9.5" cy="7" r="4" />
    <path d="M21 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M15.5 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const calendarIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [time, setTime] = useState("19:30");
  const [guests, setGuests] = useState(4);
  const [noted, setNoted] = useState(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;

    let cancelled = false;
    const timers: number[] = [];
    const after = (delay: number, run: () => void) => {
      const timer = window.setTimeout(() => {
        if (!cancelled) run();
      }, delay);
      timers.push(timer);
    };
    const stop = (event: Event) => {
      if (!event.isTrusted) return;
      cancelled = true;
      for (const timer of timers) window.clearTimeout(timer);
    };

    after(500, () => root.querySelector<HTMLButtonElement>(".fd-split-chev")?.click());
    after(3000, () => root.querySelector<HTMLButtonElement>(".fd-split-item")?.click());
    root.addEventListener("pointerdown", stop, true);
    root.addEventListener("keydown", stop, true);
    return () => {
      cancelled = true;
      for (const timer of timers) window.clearTimeout(timer);
      root.removeEventListener("pointerdown", stop, true);
      root.removeEventListener("keydown", stop, true);
    };
  }, [reduced]);

  const choose = (item: SplitItem) => {
    if (item.id === "later") setTime("20:30");
    if (item.id === "smaller") setGuests(2);
    setNoted(false);
  };

  const actions: SplitItem[] = [
    {
      id: "later",
      label: "Come at 20:30",
      icon: clockIcon as ReactNode,
    },
    {
      id: "smaller",
      label: "Make it 2 guests",
      icon: guestsIcon as ReactNode,
    },
  ];

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .fd-split.booking-split {
          --s-h: max(44px, 10.5cqw);
          --s-fs: max(14px, 4.6cqw);
          --s-px: max(14px, 4.2cqw);
          --s-bg: var(--color-ink);
          --s-bg-h: var(--color-steel);
          --s-fg: var(--color-paper);
          --s-sep: rgba(238, 240, 236, 0.35);
          --s-ring: var(--color-ink);
          --s-sh: 0 1px 0 rgba(255,255,255,0.2) inset, 0 8px 18px -14px rgba(20,24,26,0.7);
          --m-bg: var(--color-white);
          --m-fg: var(--color-ink);
          --m-mut: var(--color-steel);
          --m-line: var(--color-rail);
          --m-hover: var(--color-paper);
          --m-sh: 0 0 0 1px var(--color-rail), 0 14px 34px -18px rgba(20,24,26,0.45);
        }
        .booking-split .fd-split-menu {
          width: min(300px, 82cqw);
          min-width: 0;
          top: auto;
          bottom: calc(100% + 6px);
          padding: 2px;
          border-radius: max(10px, 2.4cqw);
          transform-origin: bottom right;
          animation-name: fd-split-in-up;
        }
        .booking-split .fd-split-item {
          min-height: max(44px, 8cqw);
          gap: max(8px, 2cqw);
          padding: 0 max(10px, 2.4cqw);
          border-radius: max(8px, 1.8cqw);
        }
        .booking-split .fd-split-item .fd-split-ic {
          width: max(16px, 4cqw);
          height: max(16px, 4cqw);
        }
        .booking-split .fd-split-t {
          font-size: max(14px, 4.5cqw);
          line-height: 1.05;
        }
      `}</style>

      <div className="absolute inset-x-[5cqw] top-[4cqw] flex items-start justify-end gap-[3cqw]">
        <p className="pt-[0.7cqw] text-right text-[4cqw] font-semibold leading-none text-steel">12:00 to 23:00</p>
      </div>

      <div className="absolute inset-x-[5cqw] top-[13cqw]">
        <h2 className="display whitespace-nowrap text-[7.5cqw] leading-none">Friday dinner draft</h2>
      </div>

      <div className="shelf absolute inset-x-[5cqw] bottom-[20cqw] px-[4cqw] py-[2.4cqw]">
        <div className="mt-[1.7cqw]">
          <SplitButton
            align="start"
            className="booking-split"
            icon={calendarIcon}
            items={actions}
            label={noted ? "Request noted" : `Book ${time} for ${guests}`}
            menuLabel="Table choices"
            onPrimary={() => setNoted(true)}
            onSelect={choose}
            size="lg"
            theme="light"
          />
        </div>
      </div>
    </div>
  );
}
