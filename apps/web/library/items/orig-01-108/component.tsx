"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from "react";

import "./table-tent-card.css";

export type TableTentFace = {
  id: string;
  kicker: string;
  title: string;
  lines: string[];
  foot: string;
};

export type TableTentFaces = [TableTentFace, TableTentFace, TableTentFace];

type TableTentCardProps = {
  faces: TableTentFaces;
  activeFace?: number;
  defaultActiveFace?: number;
  onFaceChange?: (index: number) => void;
  className?: string;
};

type DragState = {
  pointerId: number;
  startX: number;
  startRotation: number;
  history: Array<{ x: number; time: number }>;
};

const TURN = 120;
const DRAG_DEGREES_PER_PIXEL = 1.15;

function wrapIndex(index: number, count: number) {
  return ((index % count) + count) % count;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function nearestTargetFor(index: number, current: number) {
  const base = -index * TURN;
  return base + Math.round((current - base) / 360) * 360;
}

function useFullMotion(rootRef: RefObject<HTMLElement | null>) {
  const [fullMotion, setFullMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setFullMotion(Boolean(!query.matches || rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return fullMotion;
}

export default function TableTentCard({
  faces,
  activeFace,
  defaultActiveFace = 0,
  onFaceChange,
  className = "",
}: TableTentCardProps) {
  const reactId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLElement>(null);
  const fullMotion = useFullMotion(rootRef);
  const controlled = typeof activeFace === "number";
  const [internalFace, setInternalFace] = useState(wrapIndex(defaultActiveFace, 3));
  const active = wrapIndex(controlled ? activeFace : internalFace, 3);
  const [rotation, setRotation] = useState(() => -active * TURN);
  const [dragging, setDragging] = useState(false);
  const rotationRef = useRef(rotation);
  const velocityRef = useRef(0);
  const targetRef = useRef(rotation);
  const rafRef = useRef(0);
  const dragRef = useRef<DragState | null>(null);
  const draggingRef = useRef(false);

  rotationRef.current = rotation;

  const animateTo = useCallback(
    (target: number, initialVelocity = 0) => {
      cancelAnimationFrame(rafRef.current);
      targetRef.current = target;
      velocityRef.current = initialVelocity;

      if (!fullMotion) {
        velocityRef.current = 0;
        rotationRef.current = target;
        setRotation(target);
        return;
      }

      let last = 0;
      const step = (now: number) => {
        rafRef.current = 0;
        if (!last) last = now;
        const dt = clamp((now - last) / 1000, 0.001, 0.033);
        last = now;
        const current = rotationRef.current;
        const distance = targetRef.current - current;
        const acceleration = 170 * distance - 24 * velocityRef.current;
        velocityRef.current += acceleration * dt;
        const next = current + velocityRef.current * dt;
        rotationRef.current = next;
        setRotation(next);

        if (Math.abs(targetRef.current - next) < 0.08 && Math.abs(velocityRef.current) < 4) {
          velocityRef.current = 0;
          rotationRef.current = targetRef.current;
          setRotation(targetRef.current);
          return;
        }
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [fullMotion],
  );

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  useEffect(() => {
    if (draggingRef.current) return;
    animateTo(nearestTargetFor(active, rotationRef.current), velocityRef.current);
  }, [active, animateTo]);

  const selectFace = (index: number) => {
    const next = wrapIndex(index, 3);
    if (!controlled) setInternalFace(next);
    onFaceChange?.(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = active + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = active - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = 2;
    if (next === null) return;
    event.preventDefault();
    selectFace(next);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    cancelAnimationFrame(rafRef.current);
    velocityRef.current = 0;
    draggingRef.current = true;
    setDragging(true);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startRotation: rotationRef.current,
      history: [{ x: event.clientX, time: event.timeStamp }],
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const now = event.timeStamp;
    drag.history.push({ x: event.clientX, time: now });
    drag.history = drag.history.filter((point) => now - point.time <= 140);

    if (!fullMotion) return;
    const next = drag.startRotation + (event.clientX - drag.startX) * DRAG_DEGREES_PER_PIXEL;
    rotationRef.current = next;
    setRotation(next);
  };

  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    draggingRef.current = false;
    setDragging(false);
    dragRef.current = null;

    const distanceX = event.clientX - drag.startX;
    if (!fullMotion) {
      if (Math.abs(distanceX) > 28) selectFace(active + (distanceX < 0 ? 1 : -1));
      else animateTo(nearestTargetFor(active, rotationRef.current));
      return;
    }

    const now = event.timeStamp;
    const points = drag.history.length ? drag.history : [{ x: event.clientX, time: now }];
    const first = points[0];
    const elapsed = Math.max(16, now - first.time) / 1000;
    const velocity = ((event.clientX - first.x) / elapsed) * DRAG_DEGREES_PER_PIXEL;
    const projected = rotationRef.current + velocity * 0.5;
    const target = Math.round(projected / TURN) * TURN;
    const nextFace = wrapIndex(Math.round(-target / TURN), 3);
    animateTo(target, velocity);
    if (nextFace !== active) selectFace(nextFace);
  };

  const nearest = Math.round(rotation / TURN) * TURN;
  const drift = clamp((rotation - nearest) / TURN, -0.5, 0.5);
  const shadowStyle: CSSProperties = {
    opacity: 0.34 + Math.abs(drift) * 0.16,
    transform: `translateX(${drift * -5}cqw) scaleX(${1 - Math.abs(drift) * 0.16})`,
  };

  return (
    <section
      ref={rootRef}
      className={`ttt ${className}`.trim()}
      data-motion={fullMotion ? "full" : "reduced"}
      data-dragging={dragging}
      aria-label="Table tent card"
      onKeyDown={handleKeyDown}
    >
      <div className="ttt-layout">
        <div
          className="ttt-scene"
          role="group"
          tabIndex={0}
          aria-label="Table card. Drag sideways or use the arrow keys to turn it."
          aria-describedby={`ttt-${reactId}-help`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
        >
          <div className="ttt-shadow" style={shadowStyle} aria-hidden="true" />
          <div className="ttt-camera">
            <div className="ttt-prism" style={{ transform: `rotateY(${rotation}deg)` }}>
            {faces.map((face, index) => {
              const shown = index === active;
              return (
                <article
                  key={face.id}
                  className="ttt-face"
                  data-shown={shown}
                  inert={!shown}
                  aria-hidden={!shown}
                  style={{ transform: `rotateY(${index * TURN}deg) translateZ(var(--ttt-radius))` }}
                >
                  <p className="ttt-kicker">{face.kicker}</p>
                  <h2>{face.title}</h2>
                  <ul>
                    {face.lines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  <p className="ttt-foot">{face.foot}</p>
                </article>
              );
            })}
            </div>
          </div>
        </div>

        <div className="ttt-controls" role="group" aria-label="Choose a card side">
          {faces.map((face, index) => (
            <button
              key={face.id}
              type="button"
              data-active={index === active}
              aria-pressed={index === active}
              onClick={() => selectFace(index)}
            >
              {face.title}
            </button>
          ))}
        </div>
      </div>
      <p className="ttt-sr-only" id={`ttt-${reactId}-help`}>
        The card has three sides. Use the buttons, the arrow keys, or a sideways drag to choose a side.
      </p>
      <p className="ttt-sr-only" aria-live="polite">
        Now showing {faces[active].title}.
      </p>
    </section>
  );
}
