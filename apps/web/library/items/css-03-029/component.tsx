"use client";

import { useEffect, useId, useRef } from "react";

import "./holo-card.css";

type FoilMemberCardProps = {
  initial?: string;
  number?: string;
  brand?: string;
  tier?: string;
  validThrough?: string;
  ariaLabel?: string;
  className?: string;
};

const clamp = (value: number) => (value < -1 ? -1 : value > 1 ? 1 : value);

export default function FoilMemberCard({
  initial = "R",
  number = "0417",
  brand = "MEMBER",
  tier = "Table card",
  validThrough = "12/27",
  ariaLabel,
  className = "",
}: FoilMemberCardProps) {
  const reactId = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const cardId = `foil-card-${reactId}`;
  const hintId = `foil-hint-${reactId}`;
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pauseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const card = cardRef.current;
    const pause = pauseRef.current;
    if (!stage || !card || !pause) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches && !card.closest("[data-preview-item]")) return undefined;

    const K = 140;
    const DAMP = 0.75;
    const C = 2 * Math.sqrt(K) * DAMP;
    let px = 0;
    let py = 0;
    let vx = 0;
    let vy = 0;
    let gx = 0;
    let gy = 0;
    let raf = 0;
    let last = 0;
    let down = false;

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      vx += (K * (gx - px) - C * vx) * dt;
      px += vx * dt;
      vy += (K * (gy - py) - C * vy) * dt;
      py += vy * dt;
      const still = Math.abs(gx - px) + Math.abs(gy - py) < 0.002 && Math.abs(vx) + Math.abs(vy) < 0.01;
      if (still) {
        px = gx;
        py = gy;
        vx = 0;
        vy = 0;
      }
      card.style.setProperty("--px", px.toFixed(4));
      card.style.setProperty("--py", py.toFixed(4));
      raf = still ? 0 : requestAnimationFrame(step);
    };

    const aim = (x: number, y: number) => {
      gx = clamp(x);
      gy = clamp(y);
      card.classList.toggle("is-held", gx !== 0 || gy !== 0 || down);
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };

    const fromPointer = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      aim(((event.clientX - rect.left) / rect.width) * 2 - 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const letGo = () => {
      down = false;
      aim(0, 0);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || down) fromPointer(event);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        down = true;
        fromPointer(event);
      }
    };
    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") letGo();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const delta = {
        ArrowLeft: [-0.25, 0],
        ArrowRight: [0.25, 0],
        ArrowUp: [0, -0.25],
        ArrowDown: [0, 0.25],
      }[event.key];
      if (delta) {
        event.preventDefault();
        aim(gx + delta[0], gy + delta[1]);
      } else if (event.key === "Escape" || event.key === "Home") {
        aim(0, 0);
      }
    };
    const onBlur = () => aim(0, 0);
    const onPause = () => {
      const on = pause.getAttribute("aria-pressed") !== "true";
      pause.setAttribute("aria-pressed", on ? "true" : "false");
      card.classList.toggle("is-paused", on);
    };

    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerdown", onPointerDown);
    card.addEventListener("pointerleave", letGo);
    card.addEventListener("pointerup", onPointerUp);
    card.addEventListener("pointercancel", letGo);
    card.addEventListener("keydown", onKeyDown);
    card.addEventListener("blur", onBlur);
    pause.addEventListener("click", onPause);

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        card.classList.toggle("is-away", !entries[0]?.isIntersecting);
      });
      observer.observe(card);
    }

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerdown", onPointerDown);
      card.removeEventListener("pointerleave", letGo);
      card.removeEventListener("pointerup", onPointerUp);
      card.removeEventListener("pointercancel", letGo);
      card.removeEventListener("keydown", onKeyDown);
      card.removeEventListener("blur", onBlur);
      pause.removeEventListener("click", onPause);
    };
  }, []);

  return (
    <div className={`foil-member-card js ${className}`.trim()}>
      <div ref={stageRef} className="foil-member-card__stage holo-stage">
        <div
          ref={cardRef}
          className="holo foil-member-card__card"
          id={cardId}
          tabIndex={0}
          role="group"
          aria-roledescription="membership card"
          aria-label={ariaLabel ?? `Sample member card, initial ${initial}, number ${number}, valid to ${validThrough}.`}
          aria-describedby={hintId}
        >
          <div className="holo-foil foil-member-card__mesh" aria-hidden="true" />
          <div className="holo-foil foil-member-card__strip" aria-hidden="true" />
          <div className="holo-foil foil-member-card__seal" aria-hidden="true"><span>{initial}</span></div>
          <p className="foil-member-card__brand"><span className="holo-foil">{brand}</span></p>
          <p className="foil-member-card__tier">{tier}</p>
          <div className="foil-member-card__who">
            <p className="foil-member-card__number">{initial} · {number}</p>
            <p className="foil-member-card__valid">valid to {validThrough}</p>
          </div>
        </div>
      </div>
      <div className="foil-member-card__side">
        <p className="foil-member-card__hint" id={hintId}>Move over the card. Arrow keys tilt it.</p>
        <button ref={pauseRef} className="foil-member-card__pause" type="button" aria-pressed="false" data-holo-pause={cardId}>
          Pause sway
        </button>
      </div>
    </div>
  );
}
