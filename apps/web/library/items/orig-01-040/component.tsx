"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import "./floor-by-floor-guide.css";

export type FloorGuideFloor = {
  id: string;
  level: string;
  name: string;
  zone: string;
  seats: number;
  stepFree: boolean;
  access: string;
  features: string[];
};

type FloorByFloorGuideProps = {
  floors?: FloorGuideFloor[];
  initialFloor?: string;
  title?: string;
  className?: string;
};

const defaultFloors: FloorGuideFloor[] = [
  {
    id: "ground",
    level: "G",
    name: "Ground floor",
    zone: "Main room",
    seats: 34,
    stepFree: true,
    access: "Step-free entrance from the street",
    features: ["Counter for collection", "Six window tables", "Accessible toilet"],
  },
  {
    id: "first",
    level: "1",
    name: "First floor",
    zone: "Quiet dining room",
    seats: 28,
    stepFree: false,
    access: "One flight of stairs; no lift",
    features: ["Bookable tables", "Low music after 20:00", "Small group table"],
  },
  {
    id: "roof",
    level: "R",
    name: "Roof terrace",
    zone: "Outdoor tables",
    seats: 22,
    stepFree: false,
    access: "Two flights of stairs",
    features: ["Blankets after sunset", "Closes in heavy rain", "Counter service"],
  },
];

function usePreviewAwareMotion(rootRef: RefObject<HTMLElement | null>) {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setEnabled(!query.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return enabled;
}

export default function FloorByFloorGuide({
  floors,
  initialFloor,
  title = "Floor guide",
  className = "",
}: FloorByFloorGuideProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const motionEnabled = usePreviewAwareMotion(rootRef);
  const baseId = useId().replace(/:/g, "");
  const options = floors?.length ? floors : defaultFloors;
  const firstId = options[0]?.id ?? "ground";
  const preferred = options.some((floor) => floor.id === initialFloor) ? initialFloor ?? firstId : firstId;
  const [selectedId, setSelectedId] = useState(preferred);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!options.some((floor) => floor.id === selectedId)) setSelectedId(firstId);
  }, [firstId, options, selectedId]);

  useEffect(() => {
    if (initialFloor && options.some((floor) => floor.id === initialFloor)) setSelectedId(initialFloor);
  }, [initialFloor, options]);

  const selected = options.find((floor) => floor.id === selectedId) ?? options[0] ?? defaultFloors[0];

  const selectFloor = (id: string, focus = false) => {
    setSelectedId(id);
    if (focus) {
      const index = options.findIndex((floor) => floor.id === id);
      buttonRefs.current[index]?.focus();
    }
  };

  const onKeyDown = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") nextIndex = Math.min(options.length - 1, index + 1);
    if (event.key === "ArrowUp") nextIndex = Math.max(0, index - 1);
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = options.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    selectFloor(options[nextIndex].id, true);
  };

  return (
    <section
      ref={rootRef}
      className={`fbg-root ${className}`.trim()}
      data-motion={motionEnabled === true ? "on" : "off"}
      aria-labelledby={`${baseId}-title`}
    >
      <div className="fbg-card">
        <header className="fbg-head">
          <div>
            <p className="fbg-kicker">Visit us</p>
            <h2 className="fbg-title" id={`${baseId}-title`}>{title}</h2>
          </div>
          <p className="fbg-count">{options.length} floors</p>
        </header>

        <div className="fbg-body">
          <div className="fbg-nav" role="radiogroup" aria-labelledby={`${baseId}-title`}>
            {options.map((floor, index) => {
              const active = floor.id === selected.id;
              return (
                <button
                  key={floor.id}
                  ref={(element) => {
                    buttonRefs.current[index] = element;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  className="fbg-floor-button"
                  data-active={active ? "true" : "false"}
                  onClick={() => selectFloor(floor.id)}
                  onKeyDown={(event) => onKeyDown(index, event)}
                >
                  <span className="fbg-level" aria-hidden="true">{floor.level}</span>
                  <span className="fbg-floor-copy">
                    <span className="fbg-floor-name">{floor.name}</span>
                    <span className="fbg-floor-zone">{floor.zone}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <article className="fbg-detail" aria-live="polite">
            <div className="fbg-detail-inner" key={selected.id}>
              <div className="fbg-detail-head">
                <span className="fbg-badge" aria-hidden="true">{selected.level}</span>
                <div className="fbg-detail-title-wrap">
                  <h3 className="fbg-detail-title">{selected.name}</h3>
                  <p className="fbg-detail-zone">{selected.zone}</p>
                </div>
              </div>

              <dl className="fbg-facts">
                <div className="fbg-fact">
                  <dt>Seats</dt>
                  <dd>{selected.seats}</dd>
                </div>
                <div className="fbg-fact">
                  <dt>Step-free</dt>
                  <dd>{selected.stepFree ? "Yes" : "No"}</dd>
                </div>
              </dl>

              <p className="fbg-access">{selected.access}</p>

              <ul className="fbg-features">
                {selected.features.slice(0, 3).map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          </article>
        </div>

        <p className="fbg-foot">Ask at the counter if you need step-free seating.</p>
      </div>
    </section>
  );
}
