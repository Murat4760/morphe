"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type RefObject,
} from "react";

import "./flavour-wheel.css";

export type FlavourFamily = {
  id: string;
  label: string;
  notes: string[];
  drinks: string[];
};

type FlavourWheelProps = {
  families: FlavourFamily[];
  selectedFamily?: string;
  defaultSelectedFamily?: string;
  onSelect?: (id: string) => void;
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

function point(angleDegrees: number, radius: number) {
  const angle = (angleDegrees * Math.PI) / 180;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
  };
}

export default function FlavourWheel({
  families,
  selectedFamily,
  defaultSelectedFamily,
  onSelect,
  className = "",
}: FlavourWheelProps) {
  const rootRef = useRef<HTMLElement>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = usePreviewReducedMotion(rootRef);
  const reactId = useId().replace(/:/g, "");
  const count = families.length;
  const step = count ? 360 / count : 0;
  const indexFor = (id: string | undefined) => {
    const found = id ? families.findIndex((family) => family.id === id) : -1;
    return found >= 0 ? found : 0;
  };
  const controlled = selectedFamily !== undefined;
  const [internalIndex, setInternalIndex] = useState(() => indexFor(defaultSelectedFamily));
  const active = wrapIndex(controlled ? indexFor(selectedFamily) : internalIndex, count);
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
      <section ref={rootRef} className={`fw ${className}`.trim()}>
        <p className="fw-empty">No tasting wheel is available.</p>
      </section>
    );
  }

  const choose = (index: number) => {
    const next = wrapIndex(index, count);
    if (!controlled) setInternalIndex(next);
    onSelect?.(families[next].id);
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

  const activeFamily = families[active];
  const shownSpin = reduced ? 0 : spin;
  const noteShapes = [
    { offset: 0, radius: 21.9 },
    { offset: -35, radius: 20.8 },
    { offset: 35, radius: 20.8 },
  ];

  return (
    <section ref={rootRef} className={`fw ${className}`.trim()} aria-label="Flavour wheel">
      <div className="fw-card">
        <div className="fw-wheel" aria-hidden={false}>
          <span className="fw-topmark" aria-hidden="true" />
          <div className="fw-hub" aria-hidden="true">
            <span>Taste</span>
          </div>
          <div
            className="fw-ring"
            style={{ transform: `rotate(${shownSpin}deg)` }}
            data-still={reduced === true}
          >
            <div className="fw-families" role="radiogroup" aria-label="Choose a flavour family" onKeyDown={moveByKey}>
              {families.map((family, index) => {
                const angle = -90 + index * step;
                const position = point(angle, 14.3);
                const selected = index === active;
                const style = {
                  "--fw-x": `${position.x}cqw`,
                  "--fw-y": `${position.y}cqw`,
                } as CSSProperties;
                return (
                  <button
                    key={family.id}
                    ref={(element) => {
                      buttonRefs.current[index] = element;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    className="fw-family"
                    data-selected={selected}
                    style={style}
                    onClick={() => choose(index)}
                  >
                    <span style={{ transform: `rotate(${-shownSpin}deg)` }}>{family.label}</span>
                  </button>
                );
              })}
            </div>
            <ul className="fw-orbit-notes" aria-hidden="true">
              {activeFamily.notes.slice(0, 3).map((note, index) => {
                const shape = noteShapes[index] ?? noteShapes[0];
                const position = point(-90 + active * step + shape.offset, shape.radius);
                const style = {
                  "--fw-x": `${position.x}cqw`,
                  "--fw-y": `${position.y}cqw`,
                  "--fw-note-order": index,
                } as CSSProperties;
                return (
                  <li key={`${activeFamily.id}-${note}`} style={style}>
                    <span style={{ transform: `rotate(${-shownSpin}deg)` }}>{note}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="fw-detail">
          <p className="fw-kicker">Tasting wheel</p>
          <h2>{activeFamily.label}</h2>
          <ul className="fw-note-list" aria-label={`Finer notes for ${activeFamily.label}`}>
            {activeFamily.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <div className="fw-drinks">
            <p>Drinks with these notes</p>
            <ul>
              {activeFamily.drinks.map((drink) => (
                <li key={drink}>{drink}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <p className="fw-sr-only" role="status" id={`${reactId}-status`}>
        {activeFamily.label}: {activeFamily.notes.join(", ")}. Drinks: {activeFamily.drinks.join(", ")}.
      </p>
    </section>
  );
}
