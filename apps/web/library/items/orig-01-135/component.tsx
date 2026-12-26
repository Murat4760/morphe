"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

import "./isometric-table-plan.css";

export type TablePlanTable = {
  id: string;
  label: string;
  seats: number;
  view: string;
  window: boolean;
  x: number;
  y: number;
  width: number;
  depth: number;
};

type IsometricTablePlanProps = {
  tables: TablePlanTable[];
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelect?: (id: string) => void;
  rotation?: number;
  defaultRotation?: number;
  onRotationChange?: (rotation: number) => void;
  className?: string;
};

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

function normaliseRotation(value: number) {
  return ((Math.round(value) % 4) + 4) % 4;
}

export default function IsometricTablePlan({
  tables,
  selectedId,
  defaultSelectedId = null,
  onSelect,
  rotation,
  defaultRotation = 0,
  onRotationChange,
  className = "",
}: IsometricTablePlanProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = usePreviewReducedMotion(rootRef);
  const motionReduced = reduced !== false;
  const selectedControlled = selectedId !== undefined;
  const rotationControlled = rotation !== undefined;
  const [internalSelected, setInternalSelected] = useState<string | null>(defaultSelectedId);
  const [internalRotation, setInternalRotation] = useState(normaliseRotation(defaultRotation));
  const activeId = selectedControlled ? selectedId : internalSelected;
  const activeRotation = normaliseRotation(rotationControlled ? rotation : internalRotation);
  const activeTable = tables.find((table) => table.id === activeId) ?? null;

  const choose = (table: TablePlanTable) => {
    if (!selectedControlled) setInternalSelected(table.id);
    onSelect?.(table.id);
  };

  const turn = () => {
    const next = normaliseRotation(activeRotation + 1);
    if (!rotationControlled) setInternalRotation(next);
    onRotationChange?.(next);
  };

  const visualTurn = motionReduced ? 0 : activeRotation * 90;
  const roomStyle = { "--itp-turn": `${visualTurn}deg` } as CSSProperties;

  return (
    <section ref={rootRef} className={`itp ${className}`.trim()} data-motion-reduced={motionReduced ? "true" : "false"} aria-label="Isometric dining room table plan">
      <div className="itp-card">
        <div className="itp-plan">
          <div className="itp-plan-head">
            <p>Dining room</p>
            <button
              type="button"
              className="itp-turn"
              aria-label="Turn the room view"
              disabled={motionReduced}
              onClick={turn}
            >
              Turn
            </button>
          </div>
          <div className="itp-stage">
            <div className="itp-room" style={roomStyle}>
              <div className="itp-wall itp-wall-back" aria-hidden="true" />
              <div className="itp-wall itp-wall-left" aria-hidden="true" />
              {tables.map((table) => {
                const selected = table.id === activeId;
                const style = {
                  "--itp-x": `${table.x}%`,
                  "--itp-y": `${table.y}%`,
                  "--itp-w": `${table.width}%`,
                  "--itp-d": `${table.depth}%`,
                  "--itp-lift": selected && !motionReduced ? "4cqw" : "1.15cqw",
                } as CSSProperties;
                return (
                  <button
                    key={table.id}
                    type="button"
                    className="itp-table"
                    data-selected={selected}
                    style={style}
                    aria-pressed={selected}
                    aria-label={`${table.label}, ${table.seats} seats, ${table.view}${table.window ? ", by the window" : ", away from the window"}`}
                    onClick={() => choose(table)}
                  >
                    <span>{table.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="itp-details" aria-live="polite">
          {activeTable ? (
            <>
              <div className="itp-detail-head">
                <strong>{activeTable.label}</strong>
                <span>{activeTable.window ? "Window table" : "Inside table"}</span>
              </div>
              <ul className="itp-facts" aria-label={`Details for ${activeTable.label}`}>
                <li>{activeTable.seats} seats</li>
                <li>{activeTable.view}</li>
                <li>{activeTable.window ? "By the window" : "Not by the window"}</li>
              </ul>
            </>
          ) : (
            <p className="itp-empty">Choose a table to see its seats and view.</p>
          )}
        </div>
      </div>
    </section>
  );
}
