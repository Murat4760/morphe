"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

import "./drink-compass.css";

export type CompassDrink = {
  id: string;
  name: string;
  strength: number;
  length: number;
};

export type CompassPoint = {
  x: number;
  y: number;
};

type DrinkCompassProps = {
  drinks: CompassDrink[];
  point?: CompassPoint;
  defaultPoint?: CompassPoint;
  onPointChange?: (point: CompassPoint) => void;
  className?: string;
};

type RankedDrink = CompassDrink & {
  distance: number;
};

type LabelBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const clamp = (value: number) => Math.min(100, Math.max(0, value));

const normalisePoint = (point: CompassPoint): CompassPoint => ({
  x: clamp(point.x),
  y: clamp(point.y),
});

function usePreviewAwareReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function overlapArea(a: LabelBox, b: LabelBox) {
  const width = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
  const height = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  return width * height;
}

function labelWidth(name: string) {
  return Math.min(44, Math.max(18, name.length * 1.85 + 5));
}

function candidateBoxes(drink: RankedDrink): LabelBox[] {
  const width = labelWidth(drink.name);
  const height = 12;
  const gap = 4;
  return [
    { x: drink.strength - width / 2, y: drink.length - height - gap, width, height },
    { x: drink.strength - width / 2, y: drink.length + gap, width, height },
    { x: drink.strength + gap, y: drink.length - height / 2, width, height },
    { x: drink.strength - width - gap, y: drink.length - height / 2, width, height },
  ];
}

function clampBox(box: LabelBox): LabelBox {
  return {
    ...box,
    x: Math.min(99 - box.width, Math.max(1, box.x)),
    y: Math.min(96 - box.height, Math.max(2, box.y)),
  };
}

function placeLabels(ranked: RankedDrink[], marker: CompassPoint) {
  const accepted: LabelBox[] = [{ x: marker.x - 5, y: marker.y - 7, width: 10, height: 14 }];
  return ranked.map((drink, order) => {
    let best = clampBox(candidateBoxes(drink)[0]);
    let bestScore = Number.POSITIVE_INFINITY;
    candidateBoxes(drink).forEach((rawBox, candidateIndex) => {
      const box = clampBox(rawBox);
      const boundaryCost =
        Math.max(0, -rawBox.x) +
        Math.max(0, rawBox.x + rawBox.width - 100) +
        Math.max(0, -rawBox.y) +
        Math.max(0, rawBox.y + rawBox.height - 100);
      const collisionCost = accepted.reduce((total, other) => total + overlapArea(box, other), 0);
      const centreCost = Math.abs(box.x + box.width / 2 - drink.strength) * 0.03;
      const score = collisionCost * 20 + boundaryCost + centreCost + candidateIndex * 0.01 + order * 0.001;
      if (score < bestScore) {
        bestScore = score;
        best = box;
      }
    });
    accepted.push(best);
    return { drink, box: best };
  });
}

export default function DrinkCompass({
  drinks,
  point,
  defaultPoint = { x: 58, y: 42 },
  onPointChange,
  className = "",
}: DrinkCompassProps) {
  const rootRef = useRef<HTMLElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLButtonElement>(null);
  const reduced = usePreviewAwareReducedMotion(rootRef);
  const [innerPoint, setInnerPoint] = useState(() => normalisePoint(defaultPoint));
  const [dragging, setDragging] = useState(false);
  const reactId = useId().replace(/:/g, "");
  const instructionsId = `${reactId}-instructions`;
  const statusId = `${reactId}-status`;
  const current = normalisePoint(point ?? innerPoint);

  const nearest = useMemo(() => {
    return drinks
      .map((drink) => ({
        ...drink,
        distance: Math.hypot(drink.strength - current.x, drink.length - current.y),
      }))
      .sort((a, b) => a.distance - b.distance || a.name.localeCompare(b.name))
      .slice(0, 3);
  }, [drinks, current.x, current.y]);

  const labels = useMemo(() => placeLabels(nearest, current), [nearest, current]);
  const nearestIds = useMemo(() => new Set(nearest.map((drink) => drink.id)), [nearest]);
  const nearestNames = nearest.map((drink) => drink.name).join(", ");

  const commitPoint = (next: CompassPoint) => {
    const clean = normalisePoint(next);
    if (point === undefined) setInnerPoint(clean);
    onPointChange?.(clean);
  };

  const pointFromEvent = (event: ReactPointerEvent<HTMLDivElement>) => {
    const plot = plotRef.current;
    if (!plot) return null;
    const rect = plot.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    };
  };

  const moveWithPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const next = pointFromEvent(event);
    if (next) commitPoint(next);
  };

  const beginDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    plotRef.current?.setPointerCapture(event.pointerId);
    setDragging(true);
    moveWithPointer(event);
    handleRef.current?.focus({ preventScroll: true });
  };

  const drag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging) moveWithPointer(event);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    if (plotRef.current?.hasPointerCapture(event.pointerId)) plotRef.current.releasePointerCapture(event.pointerId);
  };

  const moveByKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.shiftKey ? 1.5 : 5;
    const next = { ...current };
    if (event.key === "ArrowLeft") next.x -= step;
    else if (event.key === "ArrowRight") next.x += step;
    else if (event.key === "ArrowUp") next.y -= step;
    else if (event.key === "ArrowDown") next.y += step;
    else if (event.key === "Home") next.x = 0;
    else if (event.key === "End") next.x = 100;
    else return;
    event.preventDefault();
    commitPoint(next);
  };

  return (
    <section
      ref={rootRef}
      className={["drink-compass", className].filter(Boolean).join(" ")}
      aria-label="Drink compass"
      data-reduced={reduced !== false ? "true" : "false"}
      data-dragging={dragging ? "true" : "false"}
    >
      <div className="dc-head">
        <div className="dc-titleblock">
          <p className="dc-kicker">Drink compass</p>
          <h2>Find the closest pour</h2>
        </div>
        <p className="dc-nearest" id={statusId}>
          <span>Nearest</span>
          <strong>3 matches</strong>
          <span className="sr-only">{nearestNames}</span>
        </p>
      </div>

      <div
        ref={plotRef}
        className="dc-plot"
        onPointerDown={beginDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <svg className="dc-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <line className="dc-grid" x1="50" y1="0" x2="50" y2="100" />
          <line className="dc-grid" x1="0" y1="50" x2="100" y2="50" />
          {nearest.map((drink) => {
            const length = Math.max(1, Math.hypot(drink.strength - current.x, drink.length - current.y));
            return (
              <line
                key={drink.id}
                className="dc-link"
                x1={current.x}
                y1={current.y}
                x2={drink.strength}
                y2={drink.length}
                style={{ "--dc-line-length": length } as CSSProperties}
              />
            );
          })}
        </svg>

        <span className="dc-axis dc-axis-left">Mild</span>
        <span className="dc-axis dc-axis-right">Strong</span>
        <span className="dc-axis dc-axis-top">Short</span>
        <span className="dc-axis dc-axis-bottom">Long</span>

        {drinks.map((drink) => (
          <span
            key={drink.id}
            className="dc-dot"
            data-near={nearestIds.has(drink.id) ? "true" : "false"}
            style={{ left: `${drink.strength}%`, top: `${drink.length}%` }}
            aria-hidden="true"
          />
        ))}

        {labels.map(({ drink, box }) => (
          <span
            key={drink.id}
            className="dc-label"
            style={{
              left: `${box.x}%`,
              top: `${box.y}%`,
              width: `${box.width}%`,
              height: `${box.height}%`,
            }}
          >
            {drink.name}
          </span>
        ))}

        <button
          ref={handleRef}
          type="button"
          className="dc-handle"
          style={{ left: `${current.x}%`, top: `${current.y}%` }}
          aria-label={`Taste marker, ${Math.round(current.x)} percent toward strong and ${Math.round(current.y)} percent toward long`}
          aria-describedby={`${instructionsId} ${statusId}`}
          onKeyDown={moveByKey}
        >
          <span aria-hidden="true" />
        </button>
      </div>

      <p className="dc-instructions" id={instructionsId}>
        Drag or use arrow keys. Shift makes smaller steps.
      </p>
    </section>
  );
}
