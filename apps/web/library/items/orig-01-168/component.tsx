"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from "react";
import "./dress-code-scale.css";

type IconKind = "shirt" | "trousers" | "shoe" | "jacket" | "tie";

type ClothingMark = {
  kind: IconKind;
  label: string;
};

export type DressCodePoint = {
  id: string;
  shortLabel: string;
  label: string;
  house?: boolean;
  meaning: string;
  lunch: string;
  dinner: string;
  clothes: ClothingMark[];
};

export type DressCodeScaleProps = {
  points?: DressCodePoint[];
  autoDemo?: boolean;
  className?: string;
};

const defaultPoints: DressCodePoint[] = [
  {
    id: "easy",
    shortLabel: "Easy",
    label: "Come as you are",
    meaning: "Clean casual clothes are fine.",
    lunch: "Lunch is relaxed.",
    dinner: "Dinner is the same.",
    clothes: [
      { kind: "shirt", label: "tee" },
      { kind: "trousers", label: "jeans" },
      { kind: "shoe", label: "trainers" },
    ],
  },
  {
    id: "house",
    shortLabel: "House",
    label: "Easy smart",
    house: true,
    meaning: "The house sits here.",
    lunch: "Lunch: neat casual.",
    dinner: "Dinner: add a jacket.",
    clothes: [
      { kind: "shirt", label: "shirt" },
      { kind: "jacket", label: "jacket" },
      { kind: "shoe", label: "clean shoe" },
    ],
  },
  {
    id: "dressy",
    shortLabel: "Dressy",
    label: "Dressed up",
    meaning: "Sharper clothes suit the evening.",
    lunch: "Lunch stays easier.",
    dinner: "Dinner suits polish.",
    clothes: [
      { kind: "jacket", label: "jacket" },
      { kind: "tie", label: "tie" },
      { kind: "shoe", label: "dress shoe" },
    ],
  },
];

function usePreviewAwareMotion(rootRef: RefObject<HTMLElement | null>) {
  const [motionAllowed, setMotionAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setMotionAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return motionAllowed;
}

function ClothingIcon({ kind }: { kind: IconKind }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (kind === "shirt") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
        <path d="M8 4.5 12 7l4-2.5 4.5 4-2.7 2v9H6.7v-9L4 8.5l4-4Z" />
        <path d="M10 5.2c.5 1 1.1 1.5 2 1.5s1.5-.5 2-1.5" />
      </svg>
    );
  }
  if (kind === "trousers") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
        <path d="M7 4h10l1 16h-5l-1-9-1 9H6L7 4Z" />
        <path d="M7 7h10" />
      </svg>
    );
  }
  if (kind === "jacket") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
        <path d="M8 4h8l3.5 4v12h-15V8L8 4Z" />
        <path d="M9 4l3 5 3-5" />
        <path d="M12 9v11" />
      </svg>
    );
  }
  if (kind === "tie") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
        <path d="M9.5 4h5l-1 3.5h-3L9.5 4Z" />
        <path d="M10.5 7.5h3l2 10-3.5 3-3.5-3 2-10Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
      <path d="M4.5 15.5c4 0 6.8-1.8 8.6-5l3.2 3.2c.8.8 1.8 1.3 3.2 1.3v3.5h-15v-3Z" />
      <path d="M4.5 18.5h15" />
    </svg>
  );
}

function HouseMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="dsc-house-icon">
      <path d="M4.5 10.5 12 4l7.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M6.5 10v9h11v-9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export default function DressCodeScale({
  points = defaultPoints,
  autoDemo = false,
  className = "",
}: DressCodeScaleProps) {
  const rootRef = useRef<HTMLElement>(null);
  const motionAllowed = usePreviewAwareMotion(rootRef);
  const interruptedRef = useRef(false);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const housePoint = points.find((point) => point.house) ?? points[Math.min(1, points.length - 1)];
  const [selectedId, setSelectedId] = useState(housePoint?.id ?? "");

  useEffect(() => {
    if (!autoDemo || motionAllowed === null || !housePoint || points.length < 2) return undefined;
    if (interruptedRef.current) return undefined;
    if (motionAllowed === false) {
      setSelectedId(housePoint.id);
      return undefined;
    }

    interruptedRef.current = false;
    const first = points[0].id;
    const last = points[points.length - 1].id;
    const timers = [
      window.setTimeout(() => !interruptedRef.current && setSelectedId(first), 320),
      window.setTimeout(() => !interruptedRef.current && setSelectedId(last), 780),
      window.setTimeout(() => !interruptedRef.current && setSelectedId(housePoint.id), 1240),
    ];
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [autoDemo, housePoint, motionAllowed, points]);

  const selected = points.find((point) => point.id === selectedId) ?? housePoint ?? points[0];
  const selectedIndex = Math.max(0, points.findIndex((point) => point.id === selected?.id));

  const choose = (index: number, focus = false) => {
    const point = points[index];
    if (!point) return;
    interruptedRef.current = true;
    setSelectedId(point.id);
    if (focus) buttonRefs.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!points.length) return;
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (selectedIndex + 1) % points.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (selectedIndex - 1 + points.length) % points.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = points.length - 1;
    if (next === null) return;
    event.preventDefault();
    choose(next, true);
  };

  if (!selected) return null;

  return (
    <section
      ref={rootRef}
      className={`dsc-root ${className}`.trim()}
      data-motion={motionAllowed === true ? "on" : "off"}
      aria-label="Dress code scale"
      onPointerDownCapture={() => {
        interruptedRef.current = true;
      }}
      onKeyDownCapture={() => {
        interruptedRef.current = true;
      }}
    >
      <div className="dsc-card">
        <div className="dsc-main">
          <div className="dsc-scale" role="radiogroup" aria-label="Dress code points" onKeyDown={onKeyDown}>
            <span
              className="dsc-marker"
              aria-hidden="true"
              style={{ "--pos": `${((selectedIndex + 0.5) / points.length) * 100}%` } as CSSProperties}
            />
            {points.map((point, index) => {
              const active = point.id === selected.id;
              return (
                <button
                  key={point.id}
                  ref={(element) => {
                    buttonRefs.current[index] = element;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  className="dsc-point"
                  data-selected={active ? "true" : "false"}
                  data-house={point.house ? "true" : "false"}
                  onClick={() => choose(index)}
                >
                  {point.house && <HouseMark />}
                  <span className="dsc-point-label">{point.label}</span>
                  {point.house && <span className="dsc-house-word">house</span>}
                </button>
              );
            })}
          </div>

          <article className="dsc-detail" aria-live="polite">
            <div className="dsc-detail-inner" key={selected.id}>
              <div className="dsc-detail-head">
                <p className="dsc-kicker">Dress code</p>
                <h2 className="dsc-title">{selected.label}</h2>
                <p className="dsc-meaning">{selected.meaning}</p>
              </div>

              <div className="dsc-clothes" aria-label="Clothes guide">
                {selected.clothes.map((item) => (
                  <div className="dsc-cloth" key={`${selected.id}-${item.label}`}>
                    <ClothingIcon kind={item.kind} />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>

              <div className="dsc-meals">
                <p><strong>Lunch</strong><span>{selected.lunch.replace(/^Lunch:?\s*/, "")}</span></p>
                <p><strong>Dinner</strong><span>{selected.dinner.replace(/^Dinner:?\s*/, "")}</span></p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
