"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./arrival-mode-tabs.css";

export type ArrivalMode = {
  id: string;
  label: string;
  time: string;
  landmark: string;
  instruction: string;
  parking?: string;
};

type ArrivalModeTabsProps = {
  modes: ArrivalMode[];
  title?: string;
  autoDemo?: boolean;
  className?: string;
};

export default function ArrivalModeTabs({
  modes,
  title = "Getting here",
  autoDemo = false,
  className = "",
}: ArrivalModeTabsProps) {
  const baseId = useId();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const interruptedRef = useRef(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = modes.length ? Math.min(selectedIndex, modes.length - 1) : -1;
  const activeMode = activeIndex >= 0 ? modes[activeIndex] : null;

  useEffect(() => {
    if (!autoDemo || modes.length < 2) return undefined;
    interruptedRef.current = false;
    const steps = [Math.min(1, modes.length - 1), Math.min(2, modes.length - 1)];
    const timers = steps.map((index, order) =>
      window.setTimeout(
        () => {
          if (!interruptedRef.current) setSelectedIndex(index);
        },
        560 + order * 1650,
      ),
    );
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [autoDemo, modes]);

  const choose = (index: number, user = false) => {
    if (user) interruptedRef.current = true;
    setSelectedIndex(index);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!modes.length) return;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (activeIndex + 1) % modes.length;
    if (event.key === "ArrowLeft") next = (activeIndex - 1 + modes.length) % modes.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = modes.length - 1;
    if (next === null) return;
    event.preventDefault();
    choose(next, true);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className={`mo-arrival ${className}`} aria-label={title}>
      <div className="mo-arrival-inner">
        <header className="mo-arrival-head">
          <h2 className="mo-arrival-title">{title}</h2>
        </header>

        <div className="mo-arrival-tablist" role="tablist" aria-label="Arrival modes" onKeyDown={onKeyDown}>
          {modes.length > 0 && (
            <span
              className="mo-arrival-active"
              style={{
                width: `${100 / modes.length}%`,
                transform: `translateX(${activeIndex * 100}%)`,
              }}
              aria-hidden="true"
            />
          )}
          {modes.map((mode, index) => {
            const selected = index === activeIndex;
            return (
              <button
                key={mode.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${mode.id}`}
                aria-selected={selected}
                aria-controls={selected ? `${baseId}-panel-${mode.id}` : undefined}
                tabIndex={selected ? 0 : -1}
                className="mo-arrival-tab"
                onClick={() => choose(index, true)}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        {activeMode ? (
          <div
            key={activeMode.id}
            className="mo-arrival-panel"
            role="tabpanel"
            id={`${baseId}-panel-${activeMode.id}`}
            aria-labelledby={`${baseId}-tab-${activeMode.id}`}
          >
            <div className="mo-arrival-time-row">
              <strong>{activeMode.time}</strong>
              <span>{activeMode.landmark}</span>
            </div>
            <p className="mo-arrival-instruction">{activeMode.instruction}</p>
            {activeMode.parking && (
              <p className="mo-arrival-parking">
                <strong>Parking</strong>
                <span>{activeMode.parking}</span>
              </p>
            )}
          </div>
        ) : (
          <div className="mo-arrival-panel mo-arrival-empty">No arrival modes are listed.</div>
        )}
      </div>
    </section>
  );
}
