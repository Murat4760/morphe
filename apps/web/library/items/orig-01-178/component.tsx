"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./place-setting-guide.css";

export type PlacePieceId =
  | "saladFork"
  | "sidePlate"
  | "dinnerFork"
  | "dinnerPlate"
  | "dinnerKnife"
  | "soupSpoon"
  | "dessertFork"
  | "dessertSpoon"
  | "waterGlass"
  | "wineGlass";

export type PlaceSettingPiece = {
  id: PlacePieceId;
  label: string;
  detail: string;
  courses: string[];
};

export type PlaceSettingCourse = {
  id: string;
  label: string;
};

export type PlaceSettingGuideProps = {
  pieces: PlaceSettingPiece[];
  courses: PlaceSettingCourse[];
  activePieceId?: PlacePieceId;
  defaultActivePieceId?: PlacePieceId;
  onPieceChange?: (id: PlacePieceId) => void;
  courseId?: string;
  defaultCourseId?: string;
  onCourseChange?: (id: string) => void;
  title?: string;
  className?: string;
};

const order: PlacePieceId[] = [
  "saladFork",
  "sidePlate",
  "dinnerFork",
  "dinnerPlate",
  "dinnerKnife",
  "soupSpoon",
  "dessertFork",
  "dessertSpoon",
  "waterGlass",
  "wineGlass",
];

const hitBoxes: Record<PlacePieceId, { x: number; y: number; width: number; height: number; rx?: number }> = {
  saladFork: { x: 145, y: 70, width: 38, height: 94, rx: 12 },
  sidePlate: { x: 55, y: 68, width: 72, height: 80, rx: 20 },
  dinnerFork: { x: 229, y: 68, width: 42, height: 98, rx: 12 },
  dinnerPlate: { x: 268, y: 64, width: 104, height: 110, rx: 24 },
  dinnerKnife: { x: 374, y: 68, width: 36, height: 98, rx: 12 },
  soupSpoon: { x: 410, y: 68, width: 40, height: 98, rx: 12 },
  dessertFork: { x: 270, y: 18, width: 100, height: 26, rx: 10 },
  dessertSpoon: { x: 270, y: 44, width: 100, height: 26, rx: 10 },
  waterGlass: { x: 451, y: 24, width: 45, height: 48, rx: 14 },
  wineGlass: { x: 500, y: 42, width: 42, height: 48, rx: 14 },
};

function artwork(id: PlacePieceId): ReactNode {
  switch (id) {
    case "saladFork":
      return (
        <>
          <path d="M164 86V151" />
          <path d="M157 84V101M164 84V101M171 84V101M157 101H171" />
        </>
      );
    case "sidePlate":
      return (
        <>
          <circle cx="91" cy="108" r="31" />
          <circle cx="91" cy="108" r="22" />
        </>
      );
    case "dinnerFork":
      return (
        <>
          <path d="M250 83V157" />
          <path d="M241 80V101M250 80V101M259 80V101M241 101H259" />
        </>
      );
    case "dinnerPlate":
      return (
        <>
          <circle cx="320" cy="119" r="49" />
          <circle cx="320" cy="119" r="38" />
          <circle cx="320" cy="119" r="24" />
        </>
      );
    case "dinnerKnife":
      return <path d="M391 78C402 91 401 111 392 126V157" />;
    case "soupSpoon":
      return (
        <>
          <ellipse cx="430" cy="88" rx="9" ry="13" />
          <path d="M430 101V157" />
        </>
      );
    case "dessertFork":
      return (
        <>
          <path d="M284 31H356" />
          <path d="M356 24V38M364 24V38M348 24H364" />
        </>
      );
    case "dessertSpoon":
      return (
        <>
          <ellipse cx="352" cy="57" rx="12" ry="8" />
          <path d="M284 57H340" />
        </>
      );
    case "waterGlass":
      return (
        <>
          <circle cx="473" cy="48" r="18" />
          <circle cx="473" cy="48" r="11" />
        </>
      );
    case "wineGlass":
      return (
        <>
          <circle cx="521" cy="65" r="15" />
          <circle cx="521" cy="65" r="8" />
        </>
      );
  }
}

function moveIndex(index: number, count: number) {
  if (!count) return 0;
  return ((index % count) + count) % count;
}

export default function PlaceSettingGuide({
  pieces,
  courses,
  activePieceId,
  defaultActivePieceId,
  onPieceChange,
  courseId,
  defaultCourseId,
  onCourseChange,
  title = "Place setting guide",
  className = "",
}: PlaceSettingGuideProps) {
  const pieceRefs = useRef<Partial<Record<PlacePieceId, SVGGElement | null>>>({});
  const courseRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const firstPiece = defaultActivePieceId ?? pieces[0]?.id;
  const firstCourse = defaultCourseId ?? courses[0]?.id ?? "";
  const [innerPiece, setInnerPiece] = useState(firstPiece);
  const [innerCourse, setInnerCourse] = useState(firstCourse);
  const selectedPieceId = activePieceId ?? innerPiece;
  const selectedCourseId = courseId ?? innerCourse;
  const pieceMap = new Map(pieces.map((piece) => [piece.id, piece]));
  const activePiece = selectedPieceId ? pieceMap.get(selectedPieceId) : undefined;

  if (!pieces.length || !courses.length) {
    return (
      <section className={`psg ${className}`.trim()} aria-label={title}>
        <p className="psg-empty">No place setting guide is available.</p>
      </section>
    );
  }

  const selectPiece = (id: PlacePieceId) => {
    if (activePieceId === undefined) setInnerPiece(id);
    onPieceChange?.(id);
  };

  const selectCourse = (id: string) => {
    if (courseId === undefined) setInnerCourse(id);
    onCourseChange?.(id);
  };

  const movePiece = (event: KeyboardEvent<SVGSVGElement>) => {
    const current = Math.max(0, order.indexOf(selectedPieceId ?? order[0]));
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = current + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = current - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = order.length - 1;
    if (next === null) return;
    event.preventDefault();
    const id = order[moveIndex(next, order.length)];
    selectPiece(id);
    pieceRefs.current[id]?.focus();
  };

  const moveCourse = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = Math.max(0, courses.findIndex((course) => course.id === selectedCourseId));
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = current + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = current - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = courses.length - 1;
    if (next === null) return;
    event.preventDefault();
    const index = moveIndex(next, courses.length);
    selectCourse(courses[index].id);
    courseRefs.current[index]?.focus();
  };

  return (
    <section className={`psg ${className}`.trim()} aria-label={title}>
      <div className="psg-card">
        <div className="psg-drawing-wrap">
          <svg
            className="psg-drawing"
            viewBox="0 0 640 210"
            role="radiogroup"
            aria-label="Choose a piece of the place setting"
            onKeyDown={movePiece}
          >
            <rect className="psg-table" x="24" y="12" width="592" height="176" rx="24" />
            {order.map((id) => {
              const piece = pieceMap.get(id);
              if (!piece) return null;
              const hit = hitBoxes[id];
              const selected = id === selectedPieceId;
              const used = piece.courses.includes(selectedCourseId);
              return (
                <g
                  aria-checked={selected}
                  aria-label={piece.label}
                  className="psg-piece"
                  data-active={selected}
                  data-used={used}
                  key={id}
                  ref={(element) => {
                    pieceRefs.current[id] = element;
                  }}
                  role="radio"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectPiece(id)}
                  onFocus={() => selectPiece(id)}
                  onMouseEnter={() => selectPiece(id)}
                >
                  <rect className="psg-hit" x={hit.x} y={hit.y} width={hit.width} height={hit.height} rx={hit.rx} />
                  <rect className="psg-focus-ring" x={hit.x} y={hit.y} width={hit.width} height={hit.height} rx={hit.rx} />
                  <g className="psg-art">{artwork(id)}</g>
                </g>
              );
            })}
          </svg>
        </div>

        <p className="psg-name" aria-live="polite">
          {activePiece ? `${activePiece.label} · ${activePiece.detail}` : "Choose a piece"}
        </p>

        <div className="psg-courses" role="radiogroup" aria-label="Choose a course" onKeyDown={moveCourse}>
          {courses.map((course, index) => {
            const selected = course.id === selectedCourseId;
            return (
              <button
                aria-checked={selected}
                className="psg-course"
                data-selected={selected}
                key={course.id}
                ref={(element) => {
                  courseRefs.current[index] = element;
                }}
                role="radio"
                tabIndex={selected ? 0 : -1}
                type="button"
                onClick={() => selectCourse(course.id)}
              >
                {course.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
