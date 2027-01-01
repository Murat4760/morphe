"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";

import "./flexible-evening-grid.css";

export type EveningAvailability = "free" | "few" | "full";

export type EveningDay = {
  id: string;
  label: string;
  short: string;
};

export type EveningSitting = {
  id: string;
  time: string;
};

export type EveningSelection = {
  dayId: string;
  sittingId: string;
};

type Marker = {
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
};

type FlexibleEveningGridProps = {
  days: EveningDay[];
  sittings: EveningSitting[];
  availability: Record<string, EveningAvailability>;
  selected?: EveningSelection | null;
  defaultSelected?: EveningSelection | null;
  onSelect?: (selection: EveningSelection) => void;
  autoDemo?: boolean;
  title?: string;
  className?: string;
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useLayoutEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function cellKey(dayId: string, sittingId: string) {
  return `${dayId}::${sittingId}`;
}

function sameSelection(a: EveningSelection | null | undefined, b: EveningSelection | null | undefined) {
  return a?.dayId === b?.dayId && a?.sittingId === b?.sittingId;
}

export default function FlexibleEveningGrid({
  days,
  sittings,
  availability,
  selected,
  defaultSelected = null,
  onSelect,
  autoDemo = false,
  title = "Evening tables",
  className = "",
}: FlexibleEveningGridProps) {
  const reactId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLElement>(null);
  const matrixRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef(new Map<string, HTMLButtonElement>());
  const userInterrupted = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [innerSelected, setInnerSelected] = useState<EveningSelection | null>(defaultSelected);
  const [focusPosition, setFocusPosition] = useState({ day: 0, sitting: 0 });
  const [marker, setMarker] = useState<Marker>({ x: 0, y: 0, width: 0, height: 0, visible: false });
  const activeSelected = selected === undefined ? innerSelected : selected;

  const dayById = useMemo(() => new Map(days.map((day) => [day.id, day])), [days]);
  const sittingById = useMemo(() => new Map(sittings.map((sitting) => [sitting.id, sitting])), [sittings]);

  const statusFor = useCallback(
    (dayId: string, sittingId: string): EveningAvailability => availability[cellKey(dayId, sittingId)] ?? "full",
    [availability],
  );

  const selectCell = useCallback(
    (dayId: string, sittingId: string, source: "user" | "auto" = "user") => {
      if (statusFor(dayId, sittingId) === "full") return;
      if (source === "user") userInterrupted.current = true;
      const next = { dayId, sittingId };
      if (selected === undefined) {
        setInnerSelected((current) => (sameSelection(current, next) ? current : next));
      }
      onSelect?.(next);
    },
    [onSelect, selected, statusFor],
  );

  const selectRef = useRef(selectCell);
  selectRef.current = selectCell;

  useEffect(() => {
    if (!autoDemo || reduced !== false) return undefined;
    const first = days[2]?.id;
    const second = days[4]?.id;
    const sitting = sittings[1]?.id;
    const late = sittings[2]?.id;
    if (!first || !second || !sitting || !late) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!userInterrupted.current) selectRef.current(first, sitting, "auto");
      }, 620),
      window.setTimeout(() => {
        if (!userInterrupted.current) selectRef.current(second, late, "auto");
      }, 2450),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo, days, reduced, sittings]);

  const selectedKey = activeSelected ? cellKey(activeSelected.dayId, activeSelected.sittingId) : "";

  const measureMarker = useCallback(() => {
    const matrix = matrixRef.current;
    const cell = selectedKey ? cellRefs.current.get(selectedKey) : null;
    if (!matrix || !cell) {
      setMarker((current) => (current.visible ? { ...current, visible: false } : current));
      return;
    }
    const matrixBox = matrix.getBoundingClientRect();
    const cellBox = cell.getBoundingClientRect();
    const next = {
      x: cellBox.left - matrixBox.left,
      y: cellBox.top - matrixBox.top,
      width: cellBox.width,
      height: cellBox.height,
      visible: true,
    };
    setMarker((current) =>
      Math.abs(current.x - next.x) < 0.5 &&
      Math.abs(current.y - next.y) < 0.5 &&
      Math.abs(current.width - next.width) < 0.5 &&
      Math.abs(current.height - next.height) < 0.5 &&
      current.visible
        ? current
        : next,
    );
  }, [selectedKey]);

  useLayoutEffect(() => {
    measureMarker();
  }, [measureMarker, reduced]);

  useEffect(() => {
    const matrix = matrixRef.current;
    if (!matrix) return undefined;
    const observer = new ResizeObserver(measureMarker);
    observer.observe(matrix);
    return () => observer.disconnect();
  }, [measureMarker]);

  const focusCell = useCallback((day: number, sitting: number) => {
    const boundedDay = Math.max(0, Math.min(days.length - 1, day));
    const boundedSitting = Math.max(0, Math.min(sittings.length - 1, sitting));
    setFocusPosition({ day: boundedDay, sitting: boundedSitting });
    const dayId = days[boundedDay]?.id;
    const sittingId = sittings[boundedSitting]?.id;
    if (dayId && sittingId) cellRefs.current.get(cellKey(dayId, sittingId))?.focus();
  }, [days, sittings]);

  const keyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, dayIndex: number, sittingIndex: number) => {
    const key = event.key;
    if (key === "ArrowLeft") {
      event.preventDefault();
      userInterrupted.current = true;
      focusCell(dayIndex - 1, sittingIndex);
    } else if (key === "ArrowRight") {
      event.preventDefault();
      userInterrupted.current = true;
      focusCell(dayIndex + 1, sittingIndex);
    } else if (key === "ArrowUp") {
      event.preventDefault();
      userInterrupted.current = true;
      focusCell(dayIndex, sittingIndex - 1);
    } else if (key === "ArrowDown") {
      event.preventDefault();
      userInterrupted.current = true;
      focusCell(dayIndex, sittingIndex + 1);
    } else if (key === "Home") {
      event.preventDefault();
      userInterrupted.current = true;
      focusCell(0, sittingIndex);
    } else if (key === "End") {
      event.preventDefault();
      userInterrupted.current = true;
      focusCell(days.length - 1, sittingIndex);
    } else if (key === "Enter" || key === " ") {
      event.preventDefault();
      const day = days[dayIndex];
      const sitting = sittings[sittingIndex];
      if (day && sitting) selectCell(day.id, sitting.id, "user");
    }
  };

  const selectedDay = activeSelected ? dayById.get(activeSelected.dayId) : undefined;
  const selectedSitting = activeSelected ? sittingById.get(activeSelected.sittingId) : undefined;
  const selectedStatus = activeSelected ? statusFor(activeSelected.dayId, activeSelected.sittingId) : null;
  const statusWords: Record<EveningAvailability, string> = {
    free: "free",
    few: "few left",
    full: "full",
  };

  return (
    <section ref={rootRef} className={`evening-grid ${className}`.trim()} aria-labelledby={`${reactId}-title`} data-reduced={reduced === true || undefined}>
      <div className="evening-grid__frame">
        <div className="evening-grid__head">
          <div>
            <p>Sample week</p>
            <h2 id={`${reactId}-title`}>{title}</h2>
          </div>
          <span>3 sittings</span>
        </div>

        <div className="evening-grid__matrix-wrap">
          <div className="evening-grid__matrix" ref={matrixRef} role="grid" aria-label="Table availability by day and sitting">
            <div
              className="evening-grid__marker"
              aria-hidden="true"
              data-visible={marker.visible || undefined}
              style={{
                width: `${marker.width}px`,
                height: `${marker.height}px`,
                transform: `translate3d(${marker.x}px, ${marker.y}px, 0)`,
              }}
            />
            <div className="evening-grid__row evening-grid__row--head" role="row">
              <div className="evening-grid__corner" role="columnheader">
                Time
              </div>
              {days.map((day) => (
                <div className="evening-grid__day" role="columnheader" key={day.id}>
                  <span aria-hidden="true">{day.short}</span>
                  <span className="evening-grid__sr-only">{day.label}</span>
                </div>
              ))}
            </div>
            {sittings.map((sitting, sittingIndex) => (
              <div className="evening-grid__row" role="row" key={sitting.id}>
                <div className="evening-grid__time" role="rowheader">
                  {sitting.time}
                </div>
                {days.map((day, dayIndex) => {
                  const key = cellKey(day.id, sitting.id);
                  const status = statusFor(day.id, sitting.id);
                  const isSelected = selectedKey === key;
                  const isFocus = focusPosition.day === dayIndex && focusPosition.sitting === sittingIndex;
                  return (
                    <div className="evening-grid__cell" role="gridcell" key={key}>
                      <button
                        ref={(node) => {
                          if (node) cellRefs.current.set(key, node);
                          else cellRefs.current.delete(key);
                        }}
                        type="button"
                        className="evening-grid__choice"
                        data-status={status}
                        data-selected={isSelected || undefined}
                        aria-disabled={status === "full"}
                        aria-label={`${day.label} at ${sitting.time}, ${statusWords[status]}`}
                        tabIndex={isFocus ? 0 : -1}
                        onKeyDown={(event) => keyDown(event, dayIndex, sittingIndex)}
                        onClick={() => {
                          setFocusPosition({ day: dayIndex, sitting: sittingIndex });
                          selectCell(day.id, sitting.id, "user");
                        }}
                      >
                        <span>{status === "few" ? "few" : statusWords[status]}</span>
                        {status === "few" && <span>left</span>}
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <p className="evening-grid__summary" role="status" aria-live="polite">
          {selectedDay && selectedSitting && selectedStatus
            ? `${selectedDay.label} at ${selectedSitting.time}: ${statusWords[selectedStatus]}.`
            : "Choose a free sitting."}
        </p>
      </div>
    </section>
  );
}
