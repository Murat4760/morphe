"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";

export type SpecialDayStatus = "open" | "short" | "closed";

export type SpecialDay = {
  date: Date;
  status: SpecialDayStatus;
  hours: string;
  note: string;
};

type SpecialDaysStripProps = {
  days: SpecialDay[];
  selectedIndex?: number;
  defaultIndex?: number;
  onSelect?: (index: number) => void;
  className?: string;
};

const weekdayShort = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
const dayNumber = new Intl.DateTimeFormat("en-GB", { day: "numeric" });
const fullDay = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
});

function usePreviewReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function clampIndex(index: number, count: number) {
  if (!count) return 0;
  return Math.min(count - 1, Math.max(0, index));
}

function statusWord(status: SpecialDayStatus) {
  if (status === "closed") return "Closed";
  if (status === "short") return "Short day";
  return "Open";
}

function StatusIcon({ status }: { status: SpecialDayStatus }) {
  if (status === "open") {
    return <span aria-hidden="true" className="size-[0.5em] rounded-full bg-current" />;
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-[0.9em] shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <circle cx="8" cy="8" r="6.2" />
      {status === "closed" ? <path d="M5 8h6" /> : <path d="M8 5v3.2l2.2 1.4" />}
    </svg>
  );
}

export default function SpecialDaysStrip({
  days,
  selectedIndex,
  defaultIndex = 0,
  onSelect,
  className = "",
}: SpecialDaysStripProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const noteRef = useRef<HTMLDivElement>(null);
  const reduced = usePreviewReducedMotion(rootRef);
  const reactId = useId().replace(/:/g, "");
  const count = days.length;
  const controlled = typeof selectedIndex === "number";
  const [internalIndex, setInternalIndex] = useState(() => clampIndex(defaultIndex, count));
  const activeIndex = clampIndex(controlled ? selectedIndex : internalIndex, count);

  const choose = (index: number) => {
    if (index < 0 || index >= count) return;
    if (!controlled) setInternalIndex(index);
    onSelect?.(index);
  };

  useEffect(() => {
    if (!count || reduced === null) return;
    buttonRefs.current[activeIndex]?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [activeIndex, count, reduced]);

  useEffect(() => {
    if (!count || reduced !== false) return undefined;
    const note = noteRef.current;
    if (!note) return undefined;
    const animation = note.animate(
      [
        { opacity: 0.25, transform: "translateY(0.45em)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => animation.cancel();
  }, [activeIndex, count, reduced]);

  const moveByKey = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = clampIndex(activeIndex + 1, count);
    if (event.key === "ArrowLeft") next = clampIndex(activeIndex - 1, count);
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = count - 1;
    if (next === null || next === activeIndex) return;
    event.preventDefault();
    choose(next);
    buttonRefs.current[next]?.focus();
  };

  if (!count) {
    return (
      <div ref={rootRef} className={className}>
        <p className="text-[0.9em] text-steel">No dates are available.</p>
      </div>
    );
  }

  const active = days[activeIndex];
  const activeTabId = `${reactId}-tab-${activeIndex}`;
  const panelId = `${reactId}-panel`;

  return (
    <div ref={rootRef} className={className}>
      <div
        role="tablist"
        aria-label="Next 14 days"
        onKeyDown={moveByKey}
        className="flex gap-[0.55em] overflow-x-auto pb-[0.25em] [scroll-snap-type:x_mandatory] [touch-action:manipulation]"
        style={{ scrollbarWidth: "none" }}
      >
        {days.map((day, index) => {
          const selected = index === activeIndex;
          const tabId = `${reactId}-tab-${index}`;
          return (
            <button
              key={day.date.toISOString()}
              ref={(element) => {
                buttonRefs.current[index] = element;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => choose(index)}
              className={`flex min-h-[3.15em] min-w-[5.8em] snap-start flex-col items-start justify-center rounded-[0.5em] border px-[0.7em] py-[0.35em] text-left leading-none transition-colors duration-150 ${
                selected
                  ? "border-ink bg-ink text-paper"
                  : "border-rail bg-white text-ink hover:border-ink hover:bg-paper"
              }`}
            >
              <span className="text-[0.86em] font-semibold">
                {weekdayShort.format(day.date)} {dayNumber.format(day.date)}
              </span>
              <span className={`mt-[0.35em] flex items-center gap-[0.3em] text-[0.72em] font-medium ${selected ? "text-paper/80" : "text-steel"}`}>
                <StatusIcon status={day.status} />
                {statusWord(day.status)}
              </span>
            </button>
          );
        })}
      </div>

      <div
        key={activeIndex}
        ref={noteRef}
        id={panelId}
        role="tabpanel"
        aria-labelledby={activeTabId}
        className="mt-[0.6em] rounded-[0.55em] border border-rail bg-paper px-[0.8em] py-[0.6em]"
      >
        <div className="flex items-baseline justify-between gap-[0.7em]">
          <p className="min-w-0 truncate text-[0.72em] font-semibold uppercase tracking-[0.05em] text-steel">
            {fullDay.format(active.date)}
          </p>
          <p className="shrink-0 text-right text-[0.82em] font-semibold leading-none text-ink">
            {active.status === "closed" ? active.hours : `${statusWord(active.status)} · ${active.hours}`}
          </p>
        </div>
        <p className="mt-[0.35em] text-[0.82em] leading-snug text-steel">{active.note}</p>
      </div>
    </div>
  );
}
