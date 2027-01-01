"use client";

import { useEffect, useRef, useState } from "react";
import "./drum-slot-voucher.css";

export type DinnerReel = {
  label: string;
  values: string[];
};

type DinnerIdeaReelsProps = {
  reels: DinnerReel[];
  results?: string[][];
  spinSignal?: number;
  reducedMotion?: boolean;
  className?: string;
};

type Spin = (strength?: number) => void;

const FPS = 60;

function mod(a: number, n: number) {
  return ((a % n) + n) % n;
}

function token(el: HTMLElement, name: string, fallback: string) {
  return getComputedStyle(el).getPropertyValue(name).trim() || fallback;
}

function makeReel(el: HTMLElement, reduce: MediaQueryList) {
  const lis = Array.from(el.querySelectorAll<HTMLLIElement>(".reel-list > li"));
  const values = lis.map((li) => li.textContent?.trim() ?? "");
  const n = values.length;
  const step = 360 / n;
  const start = Math.max(0, lis.findIndex((li) => li.classList.contains("is-on")));
  const cyl = document.createElement("div");
  cyl.className = "reel-cyl";
  cyl.setAttribute("aria-hidden", "true");
  const faces = values.map((value) => {
    const face = document.createElement("span");
    face.className = "reel-face";
    face.textContent = value;
    cyl.appendChild(face);
    return face;
  });
  el.appendChild(cyl);
  let radius = 0;
  let pos = start;
  let anim: Animation | null = null;
  const transform = (p: number) => `translateZ(${(-radius).toFixed(2)}px) rotateX(${(p * step).toFixed(3)}deg)`;
  const measure = () => {
    const height = faces[0]?.offsetHeight || 56;
    radius = height / (2 * Math.tan(Math.PI / n));
    faces.forEach((face, i) => {
      face.style.transform = `rotateX(${(-i * step).toFixed(3)}deg) translateZ(${radius.toFixed(2)}px)`;
    });
    cyl.style.transform = transform(pos);
  };
  measure();
  el.classList.add("is-ready");
  window.addEventListener("resize", measure);

  return {
    values,
    get value() {
      return values[mod(Math.round(pos), n)];
    },
    spin(want: string | undefined, speed: number, stopAt: number) {
      let idx = want ? values.indexOf(want) : -1;
      if (idx < 0) idx = Math.floor(Math.random() * n);
      if (anim) {
        anim.commitStyles?.();
        anim.cancel();
      }
      if (reduce.matches) {
        pos = idx;
        cyl.style.transform = transform(pos);
        return 0;
      }
      const pts: number[] = [];
      let p = pos;
      let v = 0;
      let t = 0;
      const dt = 1 / FPS;
      const p0 = pos;
      for (; t < 0.12; t += dt) pts.push(p0 - 0.22 * Math.sin((Math.PI / 2) * (t / 0.12)));
      p = p0 - 0.22;
      const ramp = 0.28;
      for (let u = 0; u < ramp; u += dt) {
        v = speed * (u / ramp);
        p += v * dt;
        pts.push(p);
        t += dt;
      }
      v = speed;
      for (; t < stopAt; t += dt) {
        p += v * dt;
        pts.push(p);
      }
      const v1 = 3.2;
      let p1 = p + speed * 0.32;
      p1 = Math.ceil(p1) + mod(idx - mod(Math.ceil(p1), n), n);
      const duration = (2 * (p1 - p)) / (speed + v1);
      for (let s = dt; s <= duration + 1e-9; s += dt) {
        const x = s / duration;
        const x2 = x * x;
        const x3 = x2 * x;
        pts.push((2 * x3 - 3 * x2 + 1) * p + (x3 - 2 * x2 + x) * duration * speed + (-2 * x3 + 3 * x2) * p1 + (x3 - x2) * duration * v1);
      }
      let e = 0;
      const w = 30;
      const z = 0.42;
      v = v1;
      for (let k = 0; k < 0.5 * FPS; k += 1) {
        for (let q = 0; q < 4; q += 1) {
          v += (-2 * z * w * v - w * w * e) * (dt / 4);
          e += v * (dt / 4);
        }
        pts.push(p1 + e);
      }
      pts.push(p1);
      const frames = pts.map((point) => ({ transform: transform(point) }));
      pos = idx;
      anim = cyl.animate(frames, { duration: ((pts.length - 1) * 1000) / FPS, easing: "linear", fill: "forwards" });
      anim.onfinish = () => {
        cyl.style.transform = transform(pos);
        anim?.cancel();
        anim = null;
      };
      return ((pts.length - 1) * 1000) / FPS;
    },
    destroy() {
      anim?.cancel();
      window.removeEventListener("resize", measure);
      cyl.remove();
      el.classList.remove("is-ready");
    },
  };
}

function makeLever(button: HTMLButtonElement, root: HTMLElement, reduce: MediaQueryList, onPull: (strength: number) => void) {
  const arm = button.querySelector<HTMLElement>(".lever-arm");
  const knob = button.querySelector<HTMLElement>(".lever-knob");
  if (!arm || !knob) return () => undefined;
  const spring = token(root, "--ease-spring", "ease-out");
  const easeIn = token(root, "--ease-in", "ease-in");
  const max = 150;
  let angle = 0;
  let dragging = false;
  let moved = false;
  let geometry = { pivot: 0, length: 1 };
  let back: Animation[] = [];
  let clickTimer = 0;
  const set = (a: number) => {
    angle = a;
    arm.style.transform = `rotateX(${a.toFixed(2)}deg)`;
    knob.style.transform = `rotateX(${(-a).toFixed(2)}deg) translateZ(2.7cqw)`;
  };
  const stopBack = () => {
    back.forEach((animation) => animation.cancel());
    back = [];
  };
  const springBack = (from: number) => {
    stopBack();
    set(0);
    if (reduce.matches || !arm.animate) return;
    const options: KeyframeAnimationOptions = { duration: 760, easing: spring };
    back = [
      arm.animate([{ transform: `rotateX(${from}deg)` }, { transform: "rotateX(0deg)" }], options),
      knob.animate([{ transform: `rotateX(${-from}deg) translateZ(2.7cqw)` }, { transform: "rotateX(0deg) translateZ(2.7cqw)" }], options),
    ];
  };
  const off = () => button.getAttribute("aria-disabled") === "true";
  const down = (event: PointerEvent) => {
    if (event.button !== 0 || off()) return;
    stopBack();
    set(0);
    const rect = arm.getBoundingClientRect();
    geometry = { pivot: rect.bottom, length: arm.offsetHeight || 1 };
    dragging = true;
    moved = false;
    try {
      button.setPointerCapture(event.pointerId);
    } catch {
      // The pointer may already have been released.
    }
    button.classList.add("is-grabbed");
  };
  const move = (event: PointerEvent) => {
    if (!dragging) return;
    const cosine = Math.max(-1, Math.min(1, (geometry.pivot - event.clientY) / geometry.length));
    const a = Math.min(max, (Math.acos(cosine) * 180) / Math.PI);
    if (a > 4) moved = true;
    set(a);
  };
  const release = () => {
    if (!dragging) return;
    dragging = false;
    button.classList.remove("is-grabbed");
    const a = angle;
    if (moved) {
      springBack(a);
      if (a > 70) onPull(a / max);
    }
  };
  const click = () => {
    if (moved) {
      moved = false;
      return;
    }
    if (off()) return;
    if (!reduce.matches && arm.animate) {
      const options: KeyframeAnimationOptions = { duration: 900, easing: "linear" };
      back = [
        arm.animate(
          [
            { transform: "rotateX(0deg)", easing: easeIn },
            { transform: "rotateX(140deg)", offset: 0.32, easing: spring },
            { transform: "rotateX(0deg)" },
          ],
          options,
        ),
        knob.animate(
          [
            { transform: "rotateX(0deg) translateZ(2.7cqw)", easing: easeIn },
            { transform: "rotateX(-140deg) translateZ(2.7cqw)", offset: 0.32, easing: spring },
            { transform: "rotateX(0deg) translateZ(2.7cqw)" },
          ],
          options,
        ),
      ];
      clickTimer = window.setTimeout(() => onPull(0.9), 290);
    } else {
      onPull(0.9);
    }
  };
  button.addEventListener("pointerdown", down);
  button.addEventListener("pointermove", move);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("click", click);
  return () => {
    window.clearTimeout(clickTimer);
    stopBack();
    button.removeEventListener("pointerdown", down);
    button.removeEventListener("pointermove", move);
    button.removeEventListener("pointerup", release);
    button.removeEventListener("pointercancel", release);
    button.removeEventListener("click", click);
  };
}

export default function DinnerIdeaReels({
  reels,
  results = [],
  spinSignal = 0,
  reducedMotion,
  className = "",
}: DinnerIdeaReelsProps) {
  const rootRef = useRef<HTMLElement>(null);
  const spinRef = useRef<Spin | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string[] | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const slot = root?.querySelector<HTMLElement>(".slot");
    const lever = slot?.querySelector<HTMLButtonElement>(".slot-lever");
    if (!root || !slot) return undefined;
    const systemReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = {
      get matches() {
        return reducedMotion ?? systemReduce.matches;
      },
    } as MediaQueryList;
    const reelEls = Array.from(slot.querySelectorAll<HTMLElement>(".reel"));
    const controllers = reelEls.map((el) => makeReel(el, reduce));
    let busy = false;
    let turn = 0;
    let finishTimer = 0;
    const spin: Spin = (strength = 0.8) => {
      if (busy) return;
      busy = true;
      setSpinning(true);
      lever?.setAttribute("aria-disabled", "true");
      const want = results.length ? results[turn++ % results.length] : [];
      const speed = 12 + 8 * Math.max(0, Math.min(1, strength));
      slot.dispatchEvent(new CustomEvent("spinstart"));
      let longest = 0;
      controllers.forEach((reel, index) => {
        longest = Math.max(longest, reel.spin(want[index], speed, 0.95 + index * 0.5));
      });
      finishTimer = window.setTimeout(() => {
        busy = false;
        lever?.removeAttribute("aria-disabled");
        const values = controllers.map((reel) => reel.value);
        setResult(values);
        setSpinning(false);
        slot.dispatchEvent(new CustomEvent("spinend", { detail: { values } }));
      }, longest);
    };
    const cleanLever = lever ? makeLever(lever, root, reduce, spin) : undefined;
    spinRef.current = spin;
    return () => {
      window.clearTimeout(finishTimer);
      spinRef.current = null;
      cleanLever?.();
      controllers.forEach((reel) => reel.destroy());
    };
  }, [reels, results, reducedMotion]);

  useEffect(() => {
    if (spinSignal > 0) spinRef.current?.(0.9);
  }, [spinSignal]);

  const courseNames = reels.map((reel) => reel.label).join(", ");

  return (
    <section ref={rootRef} className={`dir ${className}`.trim()} data-motion={reducedMotion ? "reduced" : "full"} aria-label="Dinner idea reels">
      <div className="dir-card">
        <div className="dir-heading">
          <h2>Dinner ideas</h2>
          <p>{courseNames}</p>
        </div>
        <div className="cabinet slot">
          <div className="window" aria-hidden="true">
            {reels.map((reel, reelIndex) => (
              <div className="reel" key={reel.label}>
                <ol className="reel-list">
                  {reel.values.map((value, valueIndex) => (
                    <li className={valueIndex === 0 ? "is-on" : undefined} key={`${reelIndex}-${value}`}>{value}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <button className="slot-lever" type="button" aria-label="Pull the lever for dinner ideas">
            <span className="lever-arm"><span className="lever-knob" /></span>
          </button>
        </div>
        <div className={`ticket${result ? " is-won" : ""}`}>
          <p className="t-code num" role="status">{spinning ? "Spinning" : result ? result.join(" · ") : "Three course idea"}</p>
          <p className="t-body">
            {spinning ? "The reels stop left to right." : result ? "Starter, main and dessert. Pull again for another table." : "Press the lever and let the reels choose."}
          </p>
        </div>
      </div>
    </section>
  );
}
