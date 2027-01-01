"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import "./component.css";

export type SusanDish = {
  name: string;
  price: string;
  src: string;
  alt: string;
};

const stepAngle = 60;
const mod = (value: number, base: number) => ((value % base) + base) % base;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);
  return reduced;
}

export default function LazySusanTable({ dishes, autoDemo = false }: { dishes: SusanDish[]; autoDemo?: boolean }) {
  const rootRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const reduced = useStandaloneReducedMotion(rootRef);
  const [rotation, setRotation] = useState(0);
  const rotationRef = useRef(0);
  const frameRef = useRef(0);
  const dragRef = useRef({ active: false, startX: 0, startRotation: 0, lastX: 0, lastTime: 0, velocity: 0, moved: false });
  const animateToRef = useRef<(target: number, initialVelocity?: number) => void>(() => {});
  const userInteractedRef = useRef(false);
  const count = dishes.length;
  const frontIndex = mod(Math.round(-rotationRef.current / stepAngle), count);
  const front = dishes[frontIndex];

  const setBothRotation = (value: number) => {
    rotationRef.current = value;
    setRotation(value);
  };

  const stopFrame = () => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
  };

  const animateTo = (target: number, initialVelocity = 0) => {
    stopFrame();
    if (reduced) {
      setBothRotation(target);
      return;
    }
    let angle = rotationRef.current;
    let velocity = initialVelocity;
    let last = performance.now();
    const stiffness = 115;
    const damping = 2 * Math.sqrt(stiffness) * 0.84;
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      velocity += (-stiffness * (angle - target) - damping * velocity) * dt;
      angle += velocity * dt;
      if (Math.abs(angle - target) < 0.03 && Math.abs(velocity) < 2) {
        setBothRotation(target);
        frameRef.current = 0;
        return;
      }
      setBothRotation(angle);
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
  };

  const settleFromVelocity = (velocityMs: number) => {
    const projected = rotationRef.current + velocityMs * (0.998 / (1 - 0.998));
    animateTo(Math.round(projected / stepAngle) * stepAngle, velocityMs * 1000);
  };

  const chooseDish = (index: number) => {
    const current = rotationRef.current;
    const desired = -index * stepAngle;
    const turns = Math.round((current - desired) / 360);
    animateTo(desired + turns * 360);
  };

  const step = (direction: number) => {
    animateTo((Math.round(rotationRef.current / stepAngle) + direction * -1) * stepAngle);
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    userInteractedRef.current = true;
    stopFrame();
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startRotation: rotationRef.current,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    const now = performance.now();
    const dx = event.clientX - drag.startX;
    const delta = event.clientX - drag.lastX;
    const elapsed = Math.max(1, now - drag.lastTime);
    drag.velocity = drag.velocity * 0.75 + (delta / elapsed) * 0.25;
    drag.lastX = event.clientX;
    drag.lastTime = now;
    if (Math.abs(dx) > 5) drag.moved = true;
    setBothRotation(drag.startRotation + dx * 0.55);
  };

  const endDrag = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    drag.active = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (drag.moved) settleFromVelocity(drag.velocity * 0.55);
    else animateTo(Math.round(rotationRef.current / stepAngle) * stepAngle);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    userInteractedRef.current = true;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      step(1);
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      step(-1);
    }
  };

  useEffect(() => {
    animateToRef.current = animateTo;
  });

  useEffect(() => {
    if (!autoDemo || reduced || count < 2) return undefined;
    const timers: number[] = [];
    for (let move = 1; move <= count; move += 1) {
      timers.push(window.setTimeout(() => {
        if (!userInteractedRef.current) animateToRef.current(-move * stepAngle);
      }, move * 650));
    }
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo, reduced, count]);

  useEffect(() => () => stopFrame(), []);

  return (
    <section ref={rootRef} className="lazy-susan-card shelf" aria-labelledby={titleId}>
      <div className="lazy-susan-head">
        <h2 id={titleId} className="lazy-susan-title">Sharing table</h2>
        <p className="lazy-susan-sample">sample</p>
      </div>
      <div
        className="lazy-susan-scene"
        role="application"
        aria-label="Spinning dish tray. Use arrow keys to choose a dish."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="lazy-susan-tray" style={{ transform: `rotateX(58deg) rotateZ(${rotation}deg)` }}>
          {dishes.map((dish, index) => {
            const angle = index * stepAngle;
            return (
              <button
                key={dish.name}
                type="button"
className={`lazy-susan-dish${index === frontIndex ? " is-front" : ""}`}
                style={{ transform: `rotate(${angle}deg) translateY(13cqw) rotateX(-58deg)` }}
                onClick={() => {
                  if (!dragRef.current.moved) chooseDish(index);
                }}
                aria-label={`Bring ${dish.name} to the front`}
              >
                <img src={dish.src} alt={dish.alt} draggable="false" />
              </button>
            );
          })}
        </div>
      </div>
      <div className="lazy-susan-info" aria-live="polite">
        <p className="lazy-susan-name">{front.name}</p>
        <p className="lazy-susan-price">{front.price}</p>
        <p className="lazy-susan-hint">drag or use arrows</p>
      </div>
    </section>
  );
}
