"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import "./lost-and-found-shelf.css";

export type FoundObject = {
  id: string;
  name: string;
  day: string;
  week: "this" | "earlier";
  where: string;
  collect: string;
  drawing: "umbrella" | "notebook" | "scarf" | "bottle" | "glasses";
};

type LostAndFoundShelfProps = {
  objects?: FoundObject[];
  autoDemo?: boolean;
  className?: string;
};

const defaultObjects: FoundObject[] = [
  { id: "umbrella", name: "Umbrella", day: "Mon", week: "this", where: "window seat", collect: "Describe the wooden handle at the counter.", drawing: "umbrella" },
  { id: "notebook", name: "Notebook", day: "Tue", week: "this", where: "the counter", collect: "Ask for the black notebook at the till.", drawing: "notebook" },
  { id: "scarf", name: "Scarf", day: "Thu", week: "this", where: "chair six", collect: "Collect it folded in a paper bag.", drawing: "scarf" },
  { id: "bottle", name: "Bottle", day: "Fri", week: "earlier", where: "the back table", collect: "Ask for the steel bottle at the counter.", drawing: "bottle" },
  { id: "glasses", name: "Glasses", day: "Sat", week: "earlier", where: "the washroom shelf", collect: "They are kept in the office case.", drawing: "glasses" },
];

function usePreviewAwareMotion(rootRef: RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!query.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

function LineDrawing({ kind }: { kind: FoundObject["drawing"] }) {
  const common = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2 } as const;
  if (kind === "umbrella") {
    return <svg viewBox="0 0 40 40" aria-hidden="true"><path {...common} d="M7 20a13 13 0 0 1 26 0H7Z" /><path {...common} d="M20 7v3" /><path {...common} d="M20 20v11c0 3 5 3 5 0" /><path {...common} d="M13 20c0-4 3-8 7-10 4 2 7 6 7 10" /></svg>;
  }
  if (kind === "notebook") {
    return <svg viewBox="0 0 40 40" aria-hidden="true"><rect {...common} x="11" y="7" width="19" height="27" rx="2" /><path {...common} d="M16 7v27" /><path {...common} d="M20 14h6M20 19h6M20 24h4" /></svg>;
  }
  if (kind === "scarf") {
    return <svg viewBox="0 0 40 40" aria-hidden="true"><path {...common} d="M10 12c6-5 14-5 20 0-3 4-7 6-10 11l-3 9" /><path {...common} d="M15 14c4 2 8 2 11 0" /><path {...common} d="M17 32l-3 3M20 33l-2 3M23 32l-1 3" /></svg>;
  }
  if (kind === "bottle") {
    return <svg viewBox="0 0 40 40" aria-hidden="true"><path {...common} d="M16 12h8l2 5v15a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3V17l2-5Z" /><path {...common} d="M17 7h6v5h-6z" /><path {...common} d="M15 23h10" /></svg>;
  }
  return <svg viewBox="0 0 40 40" aria-hidden="true"><circle {...common} cx="14" cy="19" r="5" /><circle {...common} cx="26" cy="19" r="5" /><path {...common} d="M19 19h2M9 18l-4-3M31 18l4-3" /><path {...common} d="M13 24c1 3 3 5 7 5s6-2 7-5" /></svg>;
}

export default function LostAndFoundShelf({ objects = defaultObjects, autoDemo = false, className = "" }: LostAndFoundShelfProps) {
  const rootRef = useRef<HTMLElement>(null);
  const motionAllowed = usePreviewAwareMotion(rootRef);
  const interruptedRef = useRef(false);
  const [showAll, setShowAll] = useState(true);
  const [selectedId, setSelectedId] = useState(objects[0]?.id ?? "");
  const visibleObjects = showAll ? objects : objects.filter((object) => object.week === "this");
  const selected = objects.find((object) => object.id === selectedId) ?? visibleObjects[0] ?? objects[0];

  useEffect(() => {
    if (!visibleObjects.some((object) => object.id === selectedId) && visibleObjects[0]) setSelectedId(visibleObjects[0].id);
  }, [selectedId, visibleObjects]);

  useEffect(() => {
    if (!autoDemo || motionAllowed === null) return undefined;
    if (!motionAllowed) {
      setSelectedId("notebook");
      return undefined;
    }
    const timers = [
      window.setTimeout(() => !interruptedRef.current && setSelectedId("notebook"), 420),
      window.setTimeout(() => !interruptedRef.current && setSelectedId("scarf"), 1380),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo, motionAllowed]);

  const choose = (id: string) => {
    interruptedRef.current = true;
    setSelectedId(id);
  };

  const chooseFilter = (all: boolean) => {
    interruptedRef.current = true;
    setShowAll(all);
  };

  return (
    <section
      ref={rootRef}
      className={`lfs ${className}`.trim()}
      aria-label="Lost and found shelf"
      data-motion={motionAllowed === false ? "reduced" : "on"}
      onPointerDown={() => { interruptedRef.current = true; }}
      onKeyDown={() => { interruptedRef.current = true; }}
    >
      <div className="lfs-card">
        <header className="lfs-head">
          <div>
            <h2>Found shelf</h2>
            <p>{visibleObjects.length} {visibleObjects.length === 1 ? "thing" : "things"} shown</p>
          </div>
          <div className="lfs-filter" aria-label="Week filter">
            <button type="button" aria-pressed={!showAll} data-active={!showAll} onClick={() => chooseFilter(false)}>This week</button>
            <button type="button" aria-pressed={showAll} data-active={showAll} onClick={() => chooseFilter(true)}>All found</button>
          </div>
        </header>

        <ul className="lfs-shelf" aria-label="Found items">
          {visibleObjects.map((object) => {
            const active = object.id === selected?.id;
            return (
              <li key={object.id}>
                <button type="button" aria-pressed={active} data-active={active} onClick={() => choose(object.id)}>
                  <span className="lfs-icon"><LineDrawing kind={object.drawing} /></span>
                  <span className="lfs-name">{object.name}</span>
                  <span className="lfs-day">{object.day}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {selected && (
          <article className="lfs-detail" aria-live="polite">
            <div>
              <h3>{selected.name}</h3>
              <p>Left at {selected.where} on {selected.day}.</p>
            </div>
            <p>{selected.collect}</p>
          </article>
        )}
      </div>
    </section>
  );
}
