"use client";

import { useEffect, useMemo, useState } from "react";

import "./flavour-profile-web.css";

export type TasteKey = "sweet" | "sour" | "salty" | "bitter" | "smoky";

export type FlavourProfile = {
  id: string;
  label: string;
  values: Partial<Record<TasteKey, number>>;
};

type FlavourProfileWebProps = {
  profile: FlavourProfile;
  comparison?: FlavourProfile;
  compared?: boolean;
  defaultCompared?: boolean;
  onComparedChange?: (compared: boolean) => void;
  title?: string;
  className?: string;
};

const TASTES: TasteKey[] = ["sweet", "sour", "salty", "bitter", "smoky"];
const CENTER_X = 110;
const CENTER_Y = 96;
const RADIUS = 48;
const LABEL_RADIUS = 70;
const MAX_VALUE = 5;

function cleanValue(value: number | undefined) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(MAX_VALUE, Math.max(0, Number(value)));
}

function axisPoint(index: number, radius: number) {
  const angle = ((-90 + index * 72) * Math.PI) / 180;
  return {
    x: CENTER_X + Math.cos(angle) * radius,
    y: CENTER_Y + Math.sin(angle) * radius,
  };
}

function polygonFor(values: Partial<Record<TasteKey, number>>, radius = RADIUS) {
  return TASTES.map((taste, index) => {
    const point = axisPoint(index, radius);
    const scale = cleanValue(values[taste]) / MAX_VALUE;
    const x = CENTER_X + (point.x - CENTER_X) * scale;
    const y = CENTER_Y + (point.y - CENTER_Y) * scale;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ");
}

function ringPolygon(ring: number) {
  const radius = (RADIUS * ring) / MAX_VALUE;
  return TASTES.map((_, index) => {
    const point = axisPoint(index, radius);
    return `${point.x.toFixed(2)},${point.y.toFixed(2)}`;
  }).join(" ");
}

export default function FlavourProfileWeb({
  profile,
  comparison,
  compared,
  defaultCompared = false,
  onComparedChange,
  title = "Taste notes",
  className = "",
}: FlavourProfileWebProps) {
  const controlled = typeof compared === "boolean";
  const [internalCompared, setInternalCompared] = useState(defaultCompared);
  const [grown, setGrown] = useState(false);
  const overlayVisible = controlled ? Boolean(compared) : internalCompared;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setGrown(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const mainPoints = useMemo(() => polygonFor(profile.values), [profile.values]);
  const comparisonPoints = useMemo(
    () => (comparison ? polygonFor(comparison.values) : ""),
    [comparison],
  );

  const difference = useMemo(() => {
    if (!comparison) return null;
    let best: { taste: TasteKey; gap: number } | null = null;
    for (const taste of TASTES) {
      const gap = Math.abs(cleanValue(profile.values[taste]) - cleanValue(comparison.values[taste]));
      if (!best || gap > best.gap) best = { taste, gap };
    }
    return best;
  }, [comparison, profile.values]);

  const chooseOverlay = (next: boolean) => {
    if (!controlled) setInternalCompared(next);
    onComparedChange?.(next);
  };

  const differenceText = !comparison
    ? "One profile is shown."
    : overlayVisible && difference
      ? difference.gap === 0
        ? "The two profiles match."
        : `Largest gap: ${difference.taste}, ${difference.gap} step${difference.gap === 1 ? "" : "s"}.`
      : `Compare with ${comparison.label}.`;

  return (
    <section
      className={`fpw ${className}`.trim()}
      aria-label={title}
      data-grown={grown || undefined}
      data-compared={overlayVisible || undefined}
    >
      <div className="fpw-card">
        <div className="fpw-chart" aria-hidden="true">
          <svg viewBox="0 0 220 190" focusable="false">
            {[1, 2, 3, 4, 5].map((ring) => (
              <polygon
                key={ring}
                className={ring === 5 ? "fpw-grid fpw-grid--outer" : "fpw-grid"}
                points={ringPolygon(ring)}
              />
            ))}
            {TASTES.map((taste, index) => {
              const end = axisPoint(index, RADIUS);
              return (
                <line
                  key={taste}
                  className="fpw-axis-line"
                  x1={CENTER_X}
                  y1={CENTER_Y}
                  x2={end.x}
                  y2={end.y}
                />
              );
            })}
            <g className="fpw-shape fpw-shape--main">
              <polygon className="fpw-fill fpw-fill--main" points={mainPoints} />
              <polygon className="fpw-line fpw-line--main" points={mainPoints} />
            </g>
            {comparison && (
              <g className="fpw-shape fpw-shape--compare">
                <polygon className="fpw-fill fpw-fill--compare" points={comparisonPoints} />
                <polygon className="fpw-line fpw-line--compare" points={comparisonPoints} />
              </g>
            )}
            {TASTES.map((taste, index) => {
              const point = axisPoint(index, LABEL_RADIUS);
              const anchor = index === 0 ? "middle" : index === 1 || index === 2 ? "start" : "end";
              return (
                <text
                  key={taste}
                  className="fpw-axis-label"
                  x={point.x}
                  y={point.y}
                  textAnchor={anchor}
                  dominantBaseline="middle"
                >
                  {taste}
                </text>
              );
            })}
          </svg>
        </div>

        <div className="fpw-panel">
          <div className="fpw-heading">
            <p>{title}</p>
            <h2>{profile.label}</h2>
            {comparison && <span>with {comparison.label}</span>}
          </div>

          {comparison && (
            <div className="fpw-legend" aria-hidden="true">
              <span>
                <i className="fpw-key fpw-key--main" /> {profile.label}
              </span>
              <span>
                <i className="fpw-key fpw-key--compare" /> {comparison.label}
              </span>
            </div>
          )}

          <ul className="fpw-values" aria-label={`Sample taste scores for ${profile.label}`}>
            {TASTES.map((taste) => {
              const first = cleanValue(profile.values[taste]);
              const second = comparison ? cleanValue(comparison.values[taste]) : null;
              return (
                <li key={taste}>
                  <span>{taste}</span>
                  <strong>
                    {first}
                    {overlayVisible && second !== null ? <em> / {second}</em> : null}
                  </strong>
                </li>
              );
            })}
          </ul>

          <p className="fpw-difference" role="status" aria-live="polite">
            {differenceText}
          </p>

          {comparison && (
            <button
              type="button"
              className="fpw-toggle"
              aria-pressed={overlayVisible}
              onClick={() => chooseOverlay(!overlayVisible)}
            >
              {overlayVisible ? "Hide comparison" : "Show comparison"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
