"use client";

import { useEffect, useId, useRef } from "react";

import "./cup-fill.css";

export type CupFillGaugeProps = {
  value: number;
  full?: number;
  labelId?: string;
  decimals?: number;
  ariaLabel?: string;
  className?: string;
};

type LiquidFigure = HTMLElement & {
  liquid?: {
    set: (value: number) => void;
    splash: (kick?: number) => void;
  };
};

const SVG_NS = "http://www.w3.org/2000/svg";
const G = 400;
const WAVES = [
  { l: 150, a: 1, dir: 1, ph: 0.4, k: 0, w: 0 },
  { l: 86, a: 0.55, dir: -1, ph: 2.1, k: 0, w: 0 },
  { l: 49, a: 0.3, dir: 1, ph: 4.4, k: 0, w: 0 },
];
const TAU_WAVES = 1.5;
const TAU_SLOSH = 2.1;
const SETTLE = 7000;

function easeOut(progress: number) {
  return 1 - Math.pow(1 - progress, 3);
}

export function CupFillGauge({
  value,
  full = 76,
  labelId,
  decimals = 0,
  ariaLabel,
  className = "",
}: CupFillGaugeProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reactId = useId();
  const clipId = `jar-inside-${reactId.replace(/[^A-Za-z0-9_-]/g, "")}`;

  useEffect(() => {
    const el = rootRef.current as LiquidFigure | null;
    if (!el || el.liquid) return undefined;

    const svg = el.querySelector<SVGSVGElement>("svg");
    const inside = el.querySelector<SVGPathElement>(".lf-inside");
    const layer = el.querySelector<SVGGElement>(".lf-liquid");
    const pct = el.querySelector<HTMLElement>(".lf-pct") || (labelId ? document.getElementById(labelId) : null);
    if (!svg || !inside || !layer) return undefined;
    const svgNode = svg;

    const top = document.createElementNS(SVG_NS, "path");
    const body = document.createElementNS(SVG_NS, "path");
    const edge = document.createElementNS(SVG_NS, "path");
    top.setAttribute("class", "lf-top");
    body.setAttribute("class", "lf-body");
    edge.setAttribute("class", "lf-edge");
    layer.appendChild(top);
    layer.appendChild(body);
    layer.appendChild(edge);

    const probe = inside.cloneNode(false) as SVGPathElement;
    probe.setAttribute("opacity", "0");
    svg.appendChild(probe);
    const bb = probe.getBBox();
    svg.removeChild(probe);
    const x0 = bb.x;
    const x1 = bb.x + bb.width;
    const width = bb.width;
    const xc = x0 + width / 2;
    const yBottom = bb.y + bb.height;
    const yFull = el.dataset.full ? +el.dataset.full : bb.y;
    const decimalPlaces = +(el.dataset.decimals || 0);
    for (const wave of WAVES) {
      wave.k = (2 * Math.PI) / wave.l;
      wave.w = Math.sqrt(G * wave.k);
    }
    const kS = Math.PI / width;

    let level = 0;
    let from = 0;
    let to = 0;
    let E0 = 0;
    let A = 0;
    let B = 0;
    let wS = 1;
    let phase = 0;
    let rise: Animation | null = null;
    let riseMs = 0;
    let settle: Animation | null = null;
    let drawn = "";
    let started = false;
    let raf = 0;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const previewPlay = Boolean(el.closest("[data-preview-item]"));
    const allowMotion = !reduce.matches || previewPlay;

    function clock(ms: number, id: string, easing = "linear") {
      const animation = svgNode.animate([{ opacity: 1 }, { opacity: 1 }], {
        duration: ms,
        fill: "both",
        easing,
      });
      animation.id = id;
      return animation;
    }

    function time(animation: Animation | null) {
      if (!animation) return Infinity;
      const current = animation.currentTime;
      return current == null ? Infinity : Number(current) / 1000;
    }

    function progress(animation: Animation | null, ms: number) {
      return animation ? Math.min(1, Math.max(0, (Number(animation.currentTime) || 0) / ms)) : 1;
    }

    function slosh(seconds: number) {
      const envelope = Math.exp(-seconds / TAU_SLOSH);
      return {
        y: envelope * (A * Math.cos(wS * seconds) + B * Math.sin(wS * seconds)),
        v:
          envelope * (-A * wS * Math.sin(wS * seconds) + B * wS * Math.cos(wS * seconds)) -
          (envelope * (A * Math.cos(wS * seconds) + B * Math.sin(wS * seconds))) / TAU_SLOSH,
      };
    }

    function render() {
      const seconds = time(settle);
      const done = seconds === Infinity || seconds * 1000 >= SETTLE;
      const levelProgress = rise ? progress(rise, riseMs) : 1;
      level = from + (to - from) * easeOut(levelProgress);
      const surfaceY = yBottom - (yBottom - yFull) * level;
      const ripple = done ? 0 : E0 * Math.exp(-seconds / TAU_WAVES);
      const tilt = done ? 0 : slosh(seconds).y;
      const waveTime = phase + (done ? 0 : seconds);
      const signature = `${surfaceY.toFixed(2)},${ripple.toFixed(3)},${tilt.toFixed(3)},${waveTime.toFixed(3)}`;
      if (signature === drawn) return;
      drawn = signature;

      if (level <= 0.0005) {
        top.setAttribute("d", "");
        body.setAttribute("d", "");
        edge.setAttribute("d", "");
      } else {
        const front: string[] = [];
        const back: string[] = [];
        const depth = Math.min(4.5, (yBottom - surfaceY) * 0.35);
        for (let x = x0 - 2; x <= x1 + 2.01; x += 3) {
          const u = x - x0;
          let heightFront = 0;
          let heightBack = 0;
          for (let index = 0; index < WAVES.length; index += 1) {
            const wave = WAVES[index];
            const argument = wave.k * u - wave.dir * wave.w * waveTime + wave.ph;
            heightFront += wave.a * Math.sin(argument);
            heightBack += wave.a * Math.sin(argument + 1.3 + index);
          }
          const lean = (tilt * (x - xc)) / (width / 2);
          front.push(`${x.toFixed(1)} ${(surfaceY + ripple * heightFront + lean).toFixed(2)}`);
          back.push(`${x.toFixed(1)} ${(surfaceY - depth + ripple * 0.8 * heightBack + lean).toFixed(2)}`);
        }
        const line = `M${front.join(" L")}`;
        body.setAttribute(
          "d",
          `${line} L${x1 + 2} ${yBottom + 4} L${x0 - 2} ${yBottom + 4}Z`,
        );
        top.setAttribute("d", `M${back.join(" L")} L${front.reverse().join(" L")}Z`);
        edge.setAttribute("d", line);
      }
      if (pct) pct.textContent = `${(level * 100).toFixed(decimalPlaces)}%`;
    }

    function go(nextValue: number, kick = 1) {
      const clamped = Math.max(0, Math.min(100, nextValue)) / 100;
      if (!allowMotion || !svgNode.animate) {
        from = clamped;
        to = clamped;
        rise = null;
        settle?.cancel();
        settle = null;
        E0 = 0;
        A = 0;
        B = 0;
        drawn = "";
        render();
        return;
      }

      const seconds = time(settle);
      const alive = seconds !== Infinity && seconds * 1000 < SETTLE;
      const now = alive ? slosh(seconds) : { y: 0, v: 0 };
      const rippleNow = alive ? E0 * Math.exp(-seconds / TAU_WAVES) : 0;
      if (alive) phase += seconds;
      render();
      from = level;
      to = clamped;
      const distance = Math.abs(to - from);
      const height = Math.max(4, (yBottom - yFull) * Math.max(from, to));
      wS = Math.sqrt(G * kS * Math.tanh(kS * height));
      E0 = Math.min(5.5, rippleNow + kick * (1.1 + 22 * distance));
      const velocity = (to >= from ? 1 : -1) * Math.min(8, kick * (1.6 + 34 * distance)) * wS;
      A = now.y;
      B = (now.v + velocity + A / TAU_SLOSH) / wS;
      const ms = Math.round(Math.min(2400, 700 + 2400 * distance));
      rise?.cancel();
      settle?.cancel();
      rise = clock(ms, "level rises");
      riseMs = ms;
      settle = clock(SETTLE, "surface settles");
      drawn = "";
    }

    const frame = () => {
      render();
      raf = requestAnimationFrame(frame);
    };
    frame();

    const observer = new MutationObserver(() => {
      if (started) go(+(el.dataset.value || 0));
    });
    observer.observe(el, { attributes: true, attributeFilter: ["data-value"] });

    el.liquid = {
      set(nextValue) {
        el.dataset.value = String(nextValue);
      },
      splash(kick = 1) {
        if (started) go(to * 100, kick);
      },
    };
    el.classList.add("is-ready");

    let io: IntersectionObserver | undefined;
    const start = () => {
      started = true;
      go(+(el.dataset.value || 0), 1.6);
    };
    if (!allowMotion || !("IntersectionObserver" in window)) start();
    else {
      io = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            io?.disconnect();
            start();
          }
        },
        { threshold: 0.4 },
      );
      io.observe(el);
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      io?.disconnect();
      rise?.cancel();
      settle?.cancel();
      top.remove();
      body.remove();
      edge.remove();
      delete el.liquid;
    };
  }, [labelId]);

  return (
    <figure
      ref={rootRef}
      className={`liquid-fill jar cup-fill-gauge ${className}`.trim()}
      data-value={value}
      data-full={full}
      data-decimals={decimals}
      data-label={labelId}
      role="img"
      aria-label={ariaLabel ?? `Jar filled to ${Math.round(value)}% of the selected level.`}
    >
      <svg viewBox="0 0 250 262" aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <path
              className="lf-inside"
              d="M66 42H154V49C154 58 184 59 184 73V224C184 234 178 240 168 240H52C42 240 36 234 36 224V73C36 59 66 58 66 49Z"
            />
          </clipPath>
        </defs>
        <ellipse className="j-shadow" cx="110" cy="250" rx="86" ry="6" />
        <path
          className="j-back"
          d="M66 42H154V49C154 58 184 59 184 73V224C184 234 178 240 168 240H52C42 240 36 234 36 224V73C36 59 66 58 66 49Z"
        />
        <g className="lf-liquid" clipPath={`url(#${clipId})`} />
        <g className="j-marks">
          <path d="M172 117h12M172 158h12M172 199h12" />
          <path className="j-goal" d="M36 76H184" />
        </g>
        <path
          className="j-glass"
          d="M60 36H160V48C160 54 190 55 190 71V226C190 238 182 246 170 246H50C38 246 30 238 30 226V71C30 55 60 54 60 48Z"
        />
        <path className="j-shine" d="M44 92V214" />
        <path className="j-shine j-shine2" d="M52 100V128" />
        <rect className="j-lid" x="54" y="16" width="112" height="22" rx="4" />
        <path className="j-ridge" d="M58 23H162M58 29H162" />
        <text className="j-label" x="196" y="80">Full</text>
        <text className="j-label" x="196" y="121">75%</text>
        <text className="j-label" x="196" y="162">50%</text>
        <text className="j-label" x="196" y="203">25%</text>
      </svg>
    </figure>
  );
}

export default CupFillGauge;
