"use client";

import { useEffect, useRef, type ReactNode } from "react";
import "./escapement-countdown.css";

export type EscapementCountdownProps = {
  endsAt: number | string | Date;
  label?: ReactNode;
  paused?: boolean;
  onEnd?: () => void;
  className?: string;
  children?: ReactNode;
};

type GearCountdownElement = HTMLDivElement & {
  gscPlay?: () => void;
  gscPause?: () => void;
  gscSet?: (seconds: number) => void;
};

const NS = "http://www.w3.org/2000/svg";
const Z = 30;
const RA = 60;
const RF = 47;
const PIVOT = -98;
const SWING = 4.2;
const PALLET = 45;

function el(name: string, attrs: Record<string, string>, parent?: SVGElement | SVGGElement) {
  const node = document.createElementNS(NS, name);
  for (const key of Object.keys(attrs)) node.setAttribute(key, attrs[key]);
  if (parent) parent.appendChild(node);
  return node;
}

function point(radius: number, deg: number) {
  const angle = (deg * Math.PI) / 180;
  return `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;
}

function wheelPath() {
  const pitch = 360 / Z;
  let d = "";
  for (let j = 0; j < Z; j += 1) {
    const c = j * pitch;
    d += `${j ? "L" : "M"}${point(RF, c)}L${point(RA, c + 2)}L${point(RA - 0.6, c + 4.2)}L${point(RF + 2, c + pitch * 0.86)}L${point(RF, c + pitch * 0.94)}`;
    d += `A${RF} ${RF} 0 0 1 ${point(RF, c + pitch)}`;
  }
  d += "Z";
  const rim = RF - 7;
  const hub = 9;
  for (let s = 0; s < 4; s += 1) {
    const a0 = s * 90 + 9;
    const a1 = s * 90 + 81;
    d += `M${point(hub + 4, a0 + 14)}L${point(rim, a0)}A${rim} ${rim} 0 0 1 ${point(rim, a1)}L${point(hub + 4, a1 - 14)}Z`;
  }
  return `${d}M4 0A4 4 0 1 0 -4 0A4 4 0 1 0 4 0Z`;
}

function anchorParts() {
  const tipR = (RA + RF) / 2 + 2;
  const len = 15;
  const parts: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  [-90 - PALLET, -90 + PALLET].forEach((deg) => {
    const angle = (deg * Math.PI) / 180;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    parts.push({ x1: tipR * c, y1: tipR * s, x2: (tipR + len) * c, y2: (tipR + len) * s });
  });
  const left = parts[0];
  const right = parts[1];
  const arm = `M${left.x2.toFixed(2)} ${left.y2.toFixed(2)}Q${(left.x2 * 0.55).toFixed(2)} ${PIVOT + 6} 0 ${PIVOT}Q${(right.x2 * 0.55).toFixed(2)} ${PIVOT + 6} ${right.x2.toFixed(2)} ${right.y2.toFixed(2)}`;
  return { arm, pallets: parts };
}

function endMilliseconds(value: number | string | Date) {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  return new Date(value).getTime();
}

export default function EscapementCountdown({
  endsAt,
  label,
  paused = false,
  onEnd,
  className = "",
  children,
}: EscapementCountdownProps) {
  const rootRef = useRef<GearCountdownElement>(null);
  const pausedRef = useRef(paused);
  const onEndRef = useRef(onEnd);
  const endMs = endMilliseconds(endsAt);
  pausedRef.current = paused;
  onEndRef.current = onEnd;

  useEffect(() => {
    const box = rootRef.current;
    if (!box || !Number.isFinite(endMs)) return undefined;
    const svg = box.querySelector<SVGSVGElement>(".gsc-works");
    const out = box.querySelector<HTMLElement>("[data-gsc-time]");
    if (!svg || !out) return undefined;
    const host = box;
    const timeOut = out;

    svg.replaceChildren();
    svg.setAttribute("viewBox", "-78 -116 156 236");
    const pend = el("g", { transform: `translate(0 ${PIVOT})` }, svg) as SVGGElement;
    const swing = el("g", { class: "gsc-swing" }, pend) as SVGGElement;
    el("line", { x1: "0", y1: "0", x2: "0", y2: "196", class: "gsc-rod" }, swing);
    el("circle", { cx: "0", cy: "196", r: "13", class: "gsc-bob" }, swing);
    const wheelG = el("g", { class: "gsc-wheel" }, svg) as SVGGElement;
    const wheel = el("path", { d: wheelPath(), "fill-rule": "evenodd" }, wheelG) as SVGPathElement;
    el("circle", { r: "3", class: "gsc-arbor" }, svg);
    const anchorWrap = el("g", { transform: `translate(0 ${PIVOT})` }, svg) as SVGGElement;
    const anchor = el("g", { class: "gsc-anchor" }, anchorWrap) as SVGGElement;
    const parts = anchorParts();
    const body = el("g", { transform: `translate(0 ${-PIVOT})` }, anchor) as SVGGElement;
    el("path", { d: parts.arm, class: "gsc-arm" }, body);
    parts.pallets.forEach((part) => {
      el("line", {
        x1: part.x1.toFixed(2),
        y1: part.y1.toFixed(2),
        x2: part.x2.toFixed(2),
        y2: part.y2.toFixed(2),
        class: "gsc-pallet",
      }, body);
    });
    el("circle", { cx: "0", cy: "0", r: "4.5", class: "gsc-pivot" }, anchorWrap);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const swingEase = getComputedStyle(box).getPropertyValue("--ease-inout").trim() || "ease-in-out";
    const dropEase = getComputedStyle(box).getPropertyValue("--ease-spring").trim() || "ease-out";
    let pending = 0;
    let beat = 0;
    let timer = 0;
    let running = false;
    let effectiveEndMs = endMs;
    let left = Math.max(0, Math.ceil((effectiveEndMs - Date.now()) / 1000));
    let endedFired = false;

    const stillStandalone = () => reduce.matches && !host.closest("[data-preview-item]");
    const wheelDeg = (n: number) => -90 - PALLET - 10 + n * 6;
    const side = (n: number) => (n % 2 ? SWING : -SWING);

    function show(value = left) {
      const h = Math.floor(value / 3600);
      const m = Math.floor(value / 60) % 60;
      const s = value % 60;
      timeOut.textContent = [h, m, s].map((part) => (part < 10 ? `0${part}` : String(part))).join(":");
    }

    function place() {
      wheel.style.rotate = `${wheelDeg(beat)}deg`;
      anchor.style.rotate = swing.style.rotate = `${side(beat)}deg`;
    }

    function finish() {
      running = false;
      window.clearTimeout(timer);
      host.classList.add("is-ended");
      host.dispatchEvent(new CustomEvent("gscend"));
      if (!endedFired) {
        endedFired = true;
        onEndRef.current?.();
      }
    }

    function tick() {
      if (!running) return;
      const from = beat;
      beat += 1;
      left = Math.max(0, Math.ceil((effectiveEndMs - Date.now()) / 1000));
      const a0 = side(from);
      const a1 = side(beat);
      const w0 = wheelDeg(from);
      const w1 = wheelDeg(beat);
      anchor.style.rotate = swing.style.rotate = `${a1}deg`;
      wheel.style.rotate = `${w1}deg`;
      if (!reduce.matches && wheel.animate) {
        [anchor, swing].forEach((part) => {
          part.animate([{ rotate: `${a0}deg` }, { rotate: `${a1}deg` }], { duration: 980, easing: swingEase });
        });
        const hold: Keyframe[] = [
          { rotate: `${w0}deg`, offset: 0 },
          { rotate: `${w0}deg`, offset: 0.42, easing: dropEase },
          { rotate: `${w1}deg`, offset: 0.72 },
          { rotate: `${w1}deg`, offset: 1 },
        ];
        wheel.animate(hold, { duration: 1000 });
      }
      const now = left;
      pending = window.setTimeout(() => {
        show(now);
        host.dispatchEvent(new CustomEvent("gsctick", { detail: { left: now } }));
        if (now === 0) finish();
      }, reduce.matches ? 0 : 420);
      if (left > 0) timer = window.setTimeout(tick, 1000);
    }

    host.gscPlay = () => {
      if (running || left === 0 || pausedRef.current || stillStandalone()) return;
      running = true;
      timer = window.setTimeout(tick, 1000);
    };
    host.gscPause = () => {
      running = false;
      window.clearTimeout(timer);
    };
    host.gscSet = (seconds: number) => {
      window.clearTimeout(pending);
      effectiveEndMs = Date.now() + Math.max(0, seconds) * 1000;
      left = Math.max(0, Math.ceil((effectiveEndMs - Date.now()) / 1000));
      host.classList.toggle("is-ended", left === 0);
      if (left > 0) endedFired = false;
      show();
      updateRunning();
    };

    const updateRunning = () => {
      if (pausedRef.current || stillStandalone()) host.gscPause?.();
      else host.gscPlay?.();
    };
    reduce.addEventListener("change", updateRunning);

    place();
    show();
    host.classList.add("is-ready");
    if (left === 0) finish();
    else updateRunning();

    return () => {
      reduce.removeEventListener("change", updateRunning);
      running = false;
      window.clearTimeout(timer);
      window.clearTimeout(pending);
      for (const node of [wheel, anchor, swing]) {
        for (const animation of node.getAnimations()) animation.cancel();
      }
      svg.replaceChildren();
      host.classList.remove("is-ready", "is-ended");
      delete host.gscPlay;
      delete host.gscPause;
      delete host.gscSet;
    };
  }, [endMs]);

  useEffect(() => {
    const box = rootRef.current;
    if (paused) box?.gscPause?.();
    else box?.gscPlay?.();
  }, [paused, endMs]);

  return (
    <div ref={rootRef} className={`gear-sale-countdown${className ? ` ${className}` : ""}`} data-left="0">
      <svg className="gsc-works" aria-hidden="true" />
      <div className="gsc-copy">
        {label ? <div className="gsc-label">{label}</div> : null}
        <p className="gsc-time" data-gsc-time>
          --:--:--
        </p>
        {children}
      </div>
    </div>
  );
}
