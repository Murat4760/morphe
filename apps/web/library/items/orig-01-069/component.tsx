"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type RefObject,
} from "react";

import "./seasonal-produce-wheel.css";

export type ProduceMonth = {
  name: string;
  short: string;
  produce: string[];
};

type SeasonalProduceWheelProps = {
  months: ProduceMonth[];
  currentMonth?: number;
  selectedMonth?: number;
  defaultSelectedMonth?: number;
  onSelect?: (index: number) => void;
  className?: string;
};

function wrapIndex(index: number, count: number) {
  if (!count) return 0;
  return ((index % count) + count) % count;
}

function usePreviewReducedMotion(rootRef: RefObject<HTMLElement | null>) {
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

export default function SeasonalProduceWheel({
  months,
  currentMonth,
  selectedMonth,
  defaultSelectedMonth,
  onSelect,
  className = "",
}: SeasonalProduceWheelProps) {
  const rootRef = useRef<HTMLElement>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = usePreviewReducedMotion(rootRef);
  const count = months.length;
  const step = count ? 360 / count : 0;
  const fallbackMonth = count ? new Date().getMonth() : 0;
  const current = wrapIndex(currentMonth ?? fallbackMonth, count);
  const controlled = typeof selectedMonth === "number";
  const firstMonth = wrapIndex(defaultSelectedMonth ?? current, count);
  const [internalMonth, setInternalMonth] = useState(firstMonth);
  const active = wrapIndex(controlled ? selectedMonth : internalMonth, count);
  const targetSpin = -active * step;
  const [spin, setSpin] = useState(targetSpin);

  useEffect(() => {
    setSpin((value) => {
      const delta = ((((targetSpin - value) % 360) + 540) % 360) - 180;
      return value + delta;
    });
  }, [targetSpin]);

  if (!count) {
    return (
      <section ref={rootRef} className={`spw ${className}`.trim()}>
        <p className="spw-empty">No produce calendar is available.</p>
      </section>
    );
  }

  const choose = (index: number) => {
    const next = wrapIndex(index, count);
    if (!controlled) setInternalMonth(next);
    onSelect?.(next);
  };

  const moveByKey = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = active + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = active - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = count - 1;
    if (next === null) return;
    event.preventDefault();
    const wrapped = wrapIndex(next, count);
    choose(wrapped);
    buttonRefs.current[wrapped]?.focus();
  };

  const activeMonth = months[active];
  const spinForPosition = reduced ? 0 : spin;

  return (
    <section ref={rootRef} className={`spw ${className}`.trim()} aria-label="Seasonal produce calendar">
      <div className="spw-card">
        <div className="spw-wheel">
          <div className="spw-track" aria-hidden="true" />
          <div className="spw-center" aria-hidden="true">
            <span className="spw-center-kicker">In season</span>
            <strong>{activeMonth.name}</strong>
            <span className="spw-center-note">{active === current ? "This month" : "Chosen month"}</span>
          </div>
          <div
            className="spw-months"
            role="radiogroup"
            aria-label="Choose a month"
            onKeyDown={moveByKey}
          >
            {months.map((month, index) => {
              const angle = ((-90 + index * step + spinForPosition) * Math.PI) / 180;
              const x = Math.cos(angle) * 16.45;
              const y = Math.sin(angle) * 16.45;
              const selected = index === active;
              const style = {
                "--spw-x": `${x}cqw`,
                "--spw-y": `${y}cqw`,
              } as CSSProperties;
              return (
                <button
                  key={month.name}
                  ref={(element) => {
                    buttonRefs.current[index] = element;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={`${month.name}${index === current ? ", current month" : ""}`}
                  tabIndex={selected ? 0 : -1}
                  className="spw-month"
                  data-selected={selected}
                  data-current={index === current}
                  style={style}
                  onClick={() => choose(index)}
                >
                  <span>{month.short}</span>
                  {index === current && <i aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="spw-panel" aria-live="polite">
          <ul className="spw-produce" aria-label={`Produce in season for ${activeMonth.name}`}>
            {activeMonth.produce.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="spw-sr-only">
            In season for {activeMonth.name}: {activeMonth.produce.join(", ")}.
          </p>
        </div>
      </div>
    </section>
  );
}
