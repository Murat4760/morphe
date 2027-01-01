"use client";

import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./tasting-flight-board.css";

export type FlightGlass = {
  id: string;
  name: string;
  note: string;
  strength: string;
  price: number;
};

export type TastingFlightBoardProps = {
  glasses: FlightGlass[];
  selectedId?: string;
  defaultSelectedId?: string;
  onSelect?: (id: string) => void;
  locale?: string;
  currency?: string;
  title?: string;
  className?: string;
};

function wrapIndex(index: number, count: number) {
  if (!count) return 0;
  return ((index % count) + count) % count;
}

function liquidPath(level: number) {
  const clamped = Math.max(0.2, Math.min(0.9, level));
  const surface = 68 - clamped * 48;
  const spread = (68 - surface) * 0.09;
  return `M${(19 - spread).toFixed(1)} ${surface.toFixed(1)}H${(41 + spread).toFixed(1)}L37.8 68H22.2Z`;
}

function GlassDrawing({ index, level }: { index: number; level: number }) {
  return (
    <svg className="tfb-glass-art" viewBox="0 0 60 80" aria-hidden="true" focusable="false">
      <path className={`tfb-liquid tfb-liquid-${index % 4}`} d={liquidPath(level)} />
      <path
        className="tfb-glass-bowl"
        d="M14 8H46L42.4 67.5Q41.7 74 35.2 74H24.8Q18.3 74 17.6 67.5Z"
      />
      <path className="tfb-glass-shine" d="M21 17L19.5 57" />
      <path className="tfb-glass-base" d="M20 74H40" />
    </svg>
  );
}

export default function TastingFlightBoard({
  glasses,
  selectedId,
  defaultSelectedId,
  onSelect,
  locale = "en-IE",
  currency = "EUR",
  title = "Tasting flight",
  className = "",
}: TastingFlightBoardProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const count = glasses.length;
  const firstId = defaultSelectedId ?? glasses[0]?.id ?? "";
  const [internalId, setInternalId] = useState(firstId);
  const activeId = selectedId ?? internalId;
  const activeIndex = Math.max(0, glasses.findIndex((glass) => glass.id === activeId));
  const active = glasses[activeIndex] ?? glasses[0];
  const formatter = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [currency, locale],
  );

  if (!count || !active) {
    return (
      <section className={`tfb ${className}`.trim()} aria-label={title}>
        <p className="tfb-empty">No tasting glasses are available.</p>
      </section>
    );
  }

  const choose = (id: string) => {
    if (selectedId === undefined) setInternalId(id);
    onSelect?.(id);
  };

  const chooseIndex = (index: number, focus = false) => {
    const next = wrapIndex(index, count);
    const glass = glasses[next];
    if (!glass) return;
    choose(glass.id);
    if (focus) buttonRefs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = activeIndex + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = activeIndex - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = count - 1;
    if (next === null) return;
    event.preventDefault();
    chooseIndex(next, true);
  };

  const next = glasses[wrapIndex(activeIndex + 1, count)];
  const positions = glasses.map((_, index) => {
    if (count === 1) return 50;
    return 16 + (index * 60) / (count - 1);
  });

  return (
    <section className={`tfb ${className}`.trim()} aria-label={title}>
      <div className="tfb-card">
        <div className="tfb-head">
          <h2>{title}</h2>
          <span>{count} pours</span>
        </div>

        <div className="tfb-stage">
          <svg className="tfb-paddle" viewBox="0 0 560 140" aria-hidden="true" focusable="false">
            <path
              className="tfb-paddle-body"
              d="M45 48H424Q447 48 465 60L521 61Q544 61 544 80Q544 99 521 99L465 100Q447 124 424 124H45Q20 124 20 86Q20 48 45 48Z"
            />
            <path className="tfb-paddle-grain" d="M50 69Q151 59 258 70T452 69M52 99Q157 111 267 98T453 100" />
            <circle className="tfb-handle-hole" cx="520" cy="80" r="8" />
            {positions.map((position, index) => (
              <circle
                className="tfb-seat"
                cx={(position / 100) * 560}
                cy="93"
                r={index === activeIndex ? "29" : "27"}
                key={`seat-${index}`}
              />
            ))}
          </svg>

          <div className="tfb-glasses" role="radiogroup" aria-label="Choose a tasting glass" onKeyDown={onKeyDown}>
            {glasses.map((glass, index) => {
              const selected = glass.id === active.id;
              const style = { left: `${positions[index]}%` } as CSSProperties;
              return (
                <button
                  aria-checked={selected}
                  aria-label={`${index + 1} of ${count}. ${glass.name}`}
                  className="tfb-glass"
                  data-selected={selected}
                  key={glass.id}
                  ref={(element) => {
                    buttonRefs.current[index] = element;
                  }}
                  role="radio"
                  style={style}
                  tabIndex={selected ? 0 : -1}
                  type="button"
                  onClick={() => choose(glass.id)}
                >
                  <GlassDrawing index={index} level={0.58 + index * 0.06} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="tfb-detail" aria-live="polite" key={active.id}>
          <div className="tfb-detail-top">
            <strong>{activeIndex + 1}. {active.name}</strong>
            <span>{formatter.format(active.price)}</span>
          </div>
          <p>{active.note}</p>
          <dl>
            <div>
              <dt>Strength</dt>
              <dd>{active.strength}</dd>
            </div>
            <div>
              <dt>Next</dt>
              <dd>{next?.name ?? active.name}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
