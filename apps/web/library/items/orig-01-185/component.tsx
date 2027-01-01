"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

import "./hanging-menu-strips.css";

export type HangingMenuStripItem = {
  name: string;
  price: string;
  detail?: string;
};

type HangingMenuStripsProps = {
  items: HangingMenuStripItem[];
  activeIndex?: number | null;
  defaultActiveIndex?: number | null;
  onActiveChange?: (index: number | null) => void;
  className?: string;
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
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

function clampIndex(index: number | null | undefined, count: number) {
  if (typeof index !== "number" || !Number.isFinite(index) || count < 1) return null;
  const rounded = Math.round(index);
  if (rounded < 0 || rounded >= count) return null;
  return rounded;
}

export default function HangingMenuStrips({
  items,
  activeIndex,
  defaultActiveIndex = null,
  onActiveChange,
  className = "",
}: HangingMenuStripsProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const controlled = activeIndex !== undefined;
  const [internalActive, setInternalActive] = useState<number | null>(clampIndex(defaultActiveIndex, items.length));
  const [pinned, setPinned] = useState<number | null>(null);
  const active = clampIndex(controlled ? activeIndex : internalActive, items.length);

  const choose = (index: number | null) => {
    const next = clampIndex(index, items.length);
    if (!controlled) setInternalActive(next);
    onActiveChange?.(next);
  };

  const show = (index: number) => choose(index);
  const hide = (index: number) => {
    if (pinned !== index) choose(null);
  };
  const togglePin = (index: number) => {
    if (pinned === index) {
      setPinned(null);
      choose(null);
      return;
    }
    setPinned(index);
    choose(index);
  };

  const count = Math.max(1, items.length);
  const style = { "--hms-count": count } as CSSProperties;

  return (
    <section
      ref={rootRef}
      className={`hms ${className}`.trim()}
      style={style}
      data-reduced={reduced === true}
      aria-label="Hanging menu strips"
    >
      <div className="hms-scene">
        <div className="hms-heading" aria-hidden="true">
          <span>Tonight</span>
          <span>{items.length} dishes</span>
        </div>
        <div className="hms-rail" aria-hidden="true" />
        <ol className="hms-list">
          {items.map((item, index) => {
            const isActive = active === index;
            const label = `${item.name}, ${item.price}${item.detail ? `, ${item.detail}` : ""}`;
            return (
              <li className="hms-item" key={`${item.name}-${index}`}>
                <button
                  type="button"
                  className="hms-strip"
                  data-active={isActive}
                  aria-label={label}
                  aria-pressed={pinned === index}
                  onPointerEnter={() => show(index)}
                  onPointerLeave={() => hide(index)}
                  onFocus={() => show(index)}
                  onBlur={() => hide(index)}
                  onClick={() => togglePin(index)}
                >
                  <span className="hms-cord" aria-hidden="true" />
                  <span className="hms-swing" aria-hidden="true">
                    <span className="hms-turn">
                      <span className="hms-face hms-face--front">
                        <span className="hms-name">{item.name}</span>
                      </span>
                      <span className="hms-face hms-face--back">
                        <span className="hms-price">{item.price}</span>
                      </span>
                    </span>
                  </span>
                  <span className="hms-under" aria-hidden="true">{item.price}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
