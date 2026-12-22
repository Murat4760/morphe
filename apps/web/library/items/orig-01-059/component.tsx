"use client";

import { useId, useRef, useState, type CSSProperties } from "react";
import "./layout-capacity-switch.css";

export type LayoutTable = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type RoomLayout = {
  id: string;
  label: string;
  capacity: number;
  note: string;
  tables: LayoutTable[];
};

export type LayoutCapacitySwitchProps = {
  layouts?: RoomLayout[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
};

const banquetTables: LayoutTable[] = [
  { x: 26, y: 9, width: 15, height: 8 },
  { x: 73, y: 9, width: 15, height: 8 },
  { x: 120, y: 9, width: 15, height: 8 },
  { x: 26, y: 25, width: 15, height: 8 },
  { x: 73, y: 25, width: 15, height: 8 },
  { x: 120, y: 25, width: 15, height: 8 },
];

const longTables: LayoutTable[] = [
  { x: 17, y: 17, width: 23, height: 8 },
  { x: 41, y: 17, width: 23, height: 8 },
  { x: 65, y: 17, width: 23, height: 8 },
  { x: 89, y: 17, width: 23, height: 8 },
  { x: 113, y: 17, width: 23, height: 8 },
  { x: 137, y: 17, width: 23, height: 8 },
];

const standingTables: LayoutTable[] = [
  { x: 19, y: 9, width: 9, height: 9 },
  { x: 59, y: 8, width: 9, height: 9 },
  { x: 101, y: 10, width: 9, height: 9 },
  { x: 149, y: 9, width: 9, height: 9 },
  { x: 39, y: 25, width: 9, height: 9 },
  { x: 122, y: 25, width: 9, height: 9 },
];

const fallbackLayouts: RoomLayout[] = [
  {
    id: "banquet",
    label: "Banquet",
    capacity: 24,
    note: "6 tables · 4 seats each",
    tables: banquetTables,
  },
  {
    id: "long-table",
    label: "Long table",
    capacity: 18,
    note: "one shared table",
    tables: longTables,
  },
  {
    id: "standing",
    label: "Standing",
    capacity: 36,
    note: "high tables · no fixed seats",
    tables: standingTables,
  },
];

type SeatMark = {
  x: number;
  y: number;
  radius: number;
  opacity: number;
};

function seatsFor(table: LayoutTable, layoutId: string, tableIndex: number): SeatMark[] {
  const hidden = { x: table.x + table.width / 2, y: table.y + table.height / 2, radius: 0.1, opacity: 0 };
  if (layoutId === "standing") return [hidden, hidden, hidden, hidden];
  if (layoutId === "long-table") {
    const y = tableIndex % 2 === 0 ? table.y - 2.6 : table.y + table.height + 2.6;
    return [
      { x: table.x + 4.5, y, radius: 1.35, opacity: 1 },
      { x: table.x + table.width / 2, y, radius: 1.35, opacity: 1 },
      { x: table.x + table.width - 4.5, y, radius: 1.35, opacity: 1 },
      hidden,
    ];
  }
  return [
    { x: table.x + table.width / 2, y: table.y - 2.6, radius: 1.35, opacity: 1 },
    { x: table.x + table.width / 2, y: table.y + table.height + 2.6, radius: 1.35, opacity: 1 },
    { x: table.x - 2.6, y: table.y + table.height / 2, radius: 1.35, opacity: 1 },
    { x: table.x + table.width + 2.6, y: table.y + table.height / 2, radius: 1.35, opacity: 1 },
  ];
}

const clampIndex = (index: number, count: number) => Math.max(0, Math.min(index, count - 1));

export default function LayoutCapacitySwitch({
  layouts = fallbackLayouts,
  value,
  defaultValue,
  onValueChange,
  className = "",
}: LayoutCapacitySwitchProps) {
  const baseId = useId().replace(/:/g, "");
  const buttonRefs = useRef(new Map<number, HTMLButtonElement>());
  const [innerValue, setInnerValue] = useState(() => defaultValue ?? layouts[0]?.id ?? "");
  const ids = layouts.map((layout) => layout.id);
  const controlledIndex = value === undefined ? -1 : Math.max(0, ids.indexOf(value));
  const innerIndex = Math.max(0, ids.indexOf(innerValue));
  const selectedIndex = clampIndex(controlledIndex === -1 ? innerIndex : controlledIndex, Math.max(1, layouts.length));
  const selected = layouts[selectedIndex] ?? layouts[0];

  const selectLayout = (index: number, moveFocus = false) => {
    if (!layouts.length) return;
    const next = clampIndex(index, layouts.length);
    const id = layouts[next].id;
    if (value === undefined) setInnerValue(id);
    onValueChange?.(id);
    if (moveFocus) buttonRefs.current.get(next)?.focus();
  };

  const rememberButton = (index: number) => (node: HTMLButtonElement | null) => {
    if (node) buttonRefs.current.set(index, node);
    else buttonRefs.current.delete(index);
  };

  const moveSelection = (key: string) => {
    if (!layouts.length) return false;
    let next: number | null = null;
    if (key === "ArrowRight" || key === "ArrowDown") next = (selectedIndex + 1) % layouts.length;
    if (key === "ArrowLeft" || key === "ArrowUp") next = (selectedIndex - 1 + layouts.length) % layouts.length;
    if (key === "Home") next = 0;
    if (key === "End") next = layouts.length - 1;
    if (next === null) return false;
    selectLayout(next, true);
    return true;
  };

  return (
    <section className={`lcs ${className}`} aria-label="Room layout and capacity">
      <div className="lcs-card">
        <div className="lcs-head">
          <h2 className="lcs-title">Room layout</h2>
          <p className="lcs-subtitle">private dining</p>
        </div>

        <div aria-label="Choose a layout" className="lcs-control" role="radiogroup">
          {layouts.map((layout, index) => {
            const active = index === selectedIndex;
            return (
              <button
                aria-checked={active}
                aria-controls={`${baseId}-plan`}
                className="lcs-choice"
                id={`${baseId}-choice-${layout.id}`}
                key={layout.id}
                onClick={() => selectLayout(index)}
                onKeyDown={(keyEvent) => {
                  if (moveSelection(keyEvent.key)) keyEvent.preventDefault();
                }}
                ref={rememberButton(index)}
                role="radio"
                tabIndex={active ? 0 : -1}
                type="button"
              >
                {layout.label}
              </button>
            );
          })}
        </div>

        {selected ? (
          <div className="lcs-plan" id={`${baseId}-plan`} aria-labelledby={`${baseId}-choice-${selected.id}`}>
            <svg className="lcs-svg" viewBox="0 0 190 42" role="img" aria-label={`${selected.label} floor plan`}>
              <rect className="lcs-room" x="5" y="4" width="180" height="34" rx="3" />
              <path className="lcs-door" d="M84 38v-4h22v4" />
              <path className="lcs-service" d="M9 9h7M174 9h7M9 33h7M174 33h7" />
              {selected.tables.map((table, tableIndex) => {
                const tableStyle = {
                  transform: `translate(${table.x}px, ${table.y}px) scale(${table.width}, ${table.height})`,
                } as CSSProperties;
                return (
                  <rect
                    className="lcs-table"
                    key={`table-${tableIndex}`}
                    width="1"
                    height="1"
                    rx="0.14"
                    style={tableStyle}
                  />
                );
              })}
              {selected.tables.flatMap((table, tableIndex) =>
                seatsFor(table, selected.id, tableIndex).map((seat, seatIndex) => {
                  const seatStyle = {
                    opacity: seat.opacity,
                    transform: `translate(${seat.x}px, ${seat.y}px) scale(${seat.radius}, ${seat.radius})`,
                  } as CSSProperties;
                  return (
                    <circle
                      className="lcs-seat"
                      cx="0"
                      cy="0"
                      key={`seat-${tableIndex}-${seatIndex}`}
                      r="1"
                      style={seatStyle}
                    />
                  );
                }),
              )}
            </svg>
            <div className="lcs-capacity" aria-live="polite">
              <strong className="lcs-number" key={selected.capacity}>{selected.capacity}</strong>
              <span>guests</span>
            </div>
            <p className="lcs-note">{selected.note}</p>
          </div>
        ) : (
          <p className="lcs-empty">No layouts are available.</p>
        )}
      </div>
    </section>
  );
}
