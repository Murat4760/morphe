"use client";

import { useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";

import "./dish-version-history.css";

export type DishPlateItem = {
  id: string;
  label: string;
  kind: "wedge" | "leaf" | "crumb" | "sauce" | "shred" | "ring";
  x: number;
  y: number;
  rotate?: number;
  color: string;
};

export type DishVersion = {
  id: string;
  label: string;
  title: string;
  plate: DishPlateItem[];
  added?: string[];
  removed?: string[];
  longer?: string[];
  reason: string;
};

type DishVersionHistoryProps = {
  versions: DishVersion[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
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

function PlateShape({ item }: { item: DishPlateItem }) {
  const transform = `translate(${item.x} ${item.y}) rotate(${item.rotate ?? 0})`;

  if (item.kind === "sauce") {
    return (
      <g transform={transform}>
        <ellipse rx="27" ry="11" fill={item.color} />
        <path d="M-20 -1 C-8 -8 8 8 21 0" fill="none" stroke="rgba(20, 24, 26, 0.16)" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  if (item.kind === "wedge") {
    return (
      <g transform={transform}>
        <rect x="-31" y="-9" width="62" height="18" rx="9" fill={item.color} />
        <path d="M-21 -5 L-16 6 M-4 -7 L1 7 M14 -6 L19 5" stroke="rgba(255, 255, 255, 0.42)" strokeWidth="2" strokeLinecap="round" />
        <path d="M-29 -4 C-15 -10 12 -10 29 -3" fill="none" stroke="rgba(20, 24, 26, 0.18)" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  if (item.kind === "leaf") {
    return (
      <g transform={transform}>
        <ellipse rx="8" ry="19" fill={item.color} />
        <path d="M0 -15 C-2 -6 2 5 0 15" fill="none" stroke="rgba(255, 255, 255, 0.42)" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    );
  }

  if (item.kind === "crumb") {
    return (
      <g transform={transform} fill={item.color}>
        <circle cx="-12" cy="-4" r="4.5" />
        <circle cx="0" cy="3" r="5" />
        <circle cx="12" cy="-5" r="4" />
        <circle cx="10" cy="9" r="3.5" />
        <circle cx="-4" cy="-11" r="3.5" />
      </g>
    );
  }

  if (item.kind === "shred") {
    return (
      <g transform={transform} fill="none" stroke={item.color} strokeWidth="5" strokeLinecap="round">
        <path d="M-22 -8 C-9 -15 7 -1 22 -9" />
        <path d="M-20 3 C-6 -4 8 12 21 5" />
        <path d="M-15 13 C-4 8 8 18 17 12" />
      </g>
    );
  }

  return (
    <g transform={transform} fill="none" stroke={item.color} strokeWidth="5">
      <circle r="15" />
      <circle r="7" opacity="0.68" />
    </g>
  );
}

function listText(items: string[] | undefined) {
  return (items ?? []).filter(Boolean).join(", ");
}

export default function DishVersionHistory({
  versions,
  value,
  defaultValue,
  onValueChange,
  className = "",
}: DishVersionHistoryProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const instance = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const safeVersions = useMemo(() => versions.filter((version) => version.plate.length > 0), [versions]);
  const firstId = defaultValue && safeVersions.some((version) => version.id === defaultValue)
    ? defaultValue
    : safeVersions[0]?.id ?? "";
  const [innerValue, setInnerValue] = useState(firstId);
  const activeId = value ?? innerValue;
  const active = safeVersions.find((version) => version.id === activeId) ?? safeVersions[0];

  if (!active) {
    return (
      <section className={`dvh ${className}`.trim()}>
        <p className="dvh__empty">No dish versions are available.</p>
      </section>
    );
  }

  const choose = (id: string) => {
    if (value === undefined) setInnerValue(id);
    onValueChange?.(id);
  };

  const added = listText(active.added);
  const removed = listText(active.removed);
  const longer = listText(active.longer);
  const hasChange = Boolean(added || removed || longer);
  const plateDescription = `${active.title}: ${active.plate.map((item) => item.label).join(", ")}`;

  return (
    <section
      ref={rootRef}
      className={`dvh ${className}`.trim()}
      aria-label={`Version history for ${active.title}`}
      data-motion={reduced ? "still" : "swap"}
    >
      <div className="dvh__card">
        <div className="dvh__visual">
          <svg className="dvh__plate" viewBox="0 0 200 200" role="img" aria-label={plateDescription}>
            <ellipse cx="100" cy="174" rx="57" ry="10" fill="rgba(20, 24, 26, 0.11)" />
            <circle cx="100" cy="100" r="73" fill="var(--color-white, #ffffff)" stroke="var(--color-ink, #14181a)" strokeWidth="3" />
            <circle cx="100" cy="100" r="57" fill="none" stroke="var(--color-rail, #c9cec8)" strokeWidth="2" />
            <g key={active.id} className="dvh__items">
              {active.plate.map((item) => (
                <PlateShape key={`${active.id}-${item.id}`} item={item} />
              ))}
            </g>
          </svg>
        </div>

        <div className="dvh__panel">
          <article className="dvh__details" aria-live="polite">
            <p className="dvh__eyebrow">{active.label}</p>
            <h2>{active.title}</h2>
            {added && (
              <p className="dvh__change">
                <span>Added</span>
                <ins>{added}</ins>
              </p>
            )}
            {removed && (
              <p className="dvh__change">
                <span>Taken out</span>
                <del>{removed}</del>
              </p>
            )}
            {longer && (
              <p className="dvh__change">
                <span>Cooked longer</span>
                <strong>{longer}</strong>
              </p>
            )}
            {!hasChange && <p className="dvh__baseline">First written plate.</p>}
            <p className="dvh__reason">{active.reason}</p>
          </article>

          <div className="dvh__steps" role="radiogroup" aria-label="Dish versions">
            {safeVersions.map((version) => (
              <label key={version.id} className="dvh__step" data-active={version.id === active.id || undefined}>
                <input
                  type="radio"
                  name={`dvh-${instance}`}
                  value={version.id}
                  checked={version.id === active.id}
                  onChange={() => choose(version.id)}
                  aria-label={`${version.label}: ${version.title}`}
                />
                <span>{version.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
