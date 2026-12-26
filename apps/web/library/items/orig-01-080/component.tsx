"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

import "./you-said-we-did.css";

export type FeedbackChange = {
  id: string;
  remark: string;
  change: string;
  month: string;
  monthDate?: string;
};

export type OpenFeedbackItem = {
  id: string;
  text: string;
};

export type YouSaidWeDidBoardProps = {
  pairs?: FeedbackChange[];
  openItems?: OpenFeedbackItem[];
  selectedId?: string;
  defaultSelectedId?: string;
  onSelect?: (id: string) => void;
  className?: string;
};

const fallbackPairs: FeedbackChange[] = [
  {
    id: "light",
    remark: "Too dark to read the menu",
    change: "A small lamp on every table",
    month: "March",
    monthDate: "2026-03",
  },
  {
    id: "vegetables",
    remark: "Vegetarian choices felt thin",
    change: "Two vegetable mains every day",
    month: "April",
    monthDate: "2026-04",
  },
  {
    id: "high-chairs",
    remark: "High chairs were hard to find",
    change: "High chairs now by the counter",
    month: "May",
    monthDate: "2026-05",
  },
];

const fallbackOpenItems: OpenFeedbackItem[] = [
  { id: "space", text: "More space at lunch" },
  { id: "quiet", text: "A quieter corner" },
];

export default function YouSaidWeDidBoard({
  pairs = fallbackPairs,
  openItems = fallbackOpenItems,
  selectedId,
  defaultSelectedId,
  onSelect,
  className = "",
}: YouSaidWeDidBoardProps) {
  const baseId = useId().replace(/:/g, "");
  const statusId = `${baseId}-status`;
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const firstId = defaultSelectedId ?? pairs[0]?.id ?? "";
  const [innerSelected, setInnerSelected] = useState(firstId);
  const controlled = selectedId !== undefined;
  const activeId = controlled ? selectedId : innerSelected;
  const activeIndex = Math.max(0, pairs.findIndex((pair) => pair.id === activeId));
  const activePair = pairs[activeIndex];

  const choose = (id: string) => {
    if (!controlled) setInnerSelected(id);
    onSelect?.(id);
  };

  const moveByKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!pairs.length) return;
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") nextIndex = (activeIndex + 1) % pairs.length;
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") nextIndex = (activeIndex - 1 + pairs.length) % pairs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = pairs.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const next = pairs[nextIndex];
    choose(next.id);
    rowRefs.current[nextIndex]?.focus();
  };

  if (!pairs.length) {
    return (
      <section className={`ysd ${className}`.trim()}>
        <p className="ysd-empty">No guest feedback is available.</p>
      </section>
    );
  }

  return (
    <section className={`ysd ${className}`.trim()} aria-label="You said, we did board">
      <div className="ysd-card">
        <div className="ysd-head">
          <h2>You said, we did</h2>
          <p>Sample board</p>
        </div>

        <div className="ysd-rows" role="radiogroup" aria-label="Guest remarks and changes" onKeyDown={moveByKey}>
          {pairs.map((pair, index) => {
            const selected = pair.id === activeId;
            return (
              <button
                aria-checked={selected}
                aria-describedby={statusId}
                className="ysd-row"
                data-selected={selected}
                key={pair.id}
                ref={(element) => {
                  rowRefs.current[index] = element;
                }}
                role="radio"
                tabIndex={selected ? 0 : -1}
                type="button"
                onClick={() => choose(pair.id)}
              >
                <span className="ysd-copy">
                  <span className="ysd-remark">“{pair.remark}”</span>
                  <span
                    className="ysd-connector"
                    style={{ animationDelay: `${140 + index * 90}ms` }}
                    aria-hidden="true"
                  />
                  <span className="ysd-change">{pair.change}</span>
                </span>
                <time className="ysd-month" dateTime={pair.monthDate}>
                  {pair.month}
                </time>
              </button>
            );
          })}
        </div>

        <div className="ysd-open">
          <h3>Still open</h3>
          <ul>
            {openItems.map((item) => (
              <li key={item.id}>{item.text}</li>
            ))}
          </ul>
        </div>

        <p className="ysd-sr-only" id={statusId} role="status">
          {activePair ? `${activePair.month} change selected: ${activePair.change}.` : "No change selected."}
        </p>
      </div>
    </section>
  );
}
