"use client";

/**
 * ZoomParallax, Apple-style "zoom out" scroll scene. A full-bleed hero tile
 * starts filling the viewport; as you scroll, it shrinks into the centre of a
 * 7-tile mosaic while the six surrounding tiles scale and drift into place.
 * Text overlays fade out as the grid settles, a caption fades in.
 *
 * Props:
 * - tiles: exactly 7 ReactNodes; tiles[0] is the hero (centre) tile.
 * - overlay: ReactNode shown on the hero at the start (fades out).
 * - caption: ReactNode shown under the settled grid.
 * - length: scroll length in viewport heights (default 2.6).
 * - scrollContainer: optional ref; otherwise nearest scrollable ancestor.
 * CSS vars: --fd-zpx-bg, --fd-zpx-gap, --fd-zpx-radius.
 *
 * Layout: 4×3 mosaic on wide stages (hero spans 2×2), 2×4 under 220px.
 * Each tile's final rect is measured once per resize; per frame, only
 * transforms are written (FLIP-style inverse scale from the full-bleed rect).
 * Browser support: evergreen (sticky + transforms).
 * Demo images: /img/lux/{dunes,bamboo,lantern,still-vase,still-tea} and /img/halcyon/{positano-sunset,pool-lemons}.webp (+ -800
 * variants), included in the repo's public/img/lux, copy them next to your page or swap in your own.
 * Accessibility: tiles are aria-hidden art unless you pass labelled content;
 * overlay/caption text is real text. Reduced motion shows the settled grid.
 */
import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import "./zoom-parallax.css";

export interface ZoomParallaxProps {
  tiles: ReactNode[];
  overlay?: ReactNode;
  caption?: ReactNode;
  length?: number;
  scrollContainer?: RefObject<HTMLElement | null>;
  reducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function findScrollParent(el: HTMLElement): HTMLElement | null {
  let p = el.parentElement;
  while (p && p !== document.body && p !== document.documentElement) {
    const oy = getComputedStyle(p).overflowY;
    if ((oy === "auto" || oy === "scroll" || oy === "overlay") && p.scrollHeight > p.clientHeight + 1) return p;
    p = p.parentElement;
  }
  return null;
}

export function ZoomParallax({ tiles, overlay, caption, length = 2.6, scrollContainer, reducedMotion, className, style }: ZoomParallaxProps) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cells = useRef<(HTMLDivElement | null)[]>([]);
  const inners = useRef<(HTMLDivElement | null)[]>([]);
  const ov = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const st = stage.current;
    if (!el || !st) return undefined;
    const sc = scrollContainer?.current ?? findScrollParent(el);
    const target: HTMLElement | Window = sc ?? window;
    if (sc) {
      el.dataset.contained = "";
      el.style.setProperty("--fd-zpx-vh", `${sc.clientHeight}px`);
    }

    const clearMode = () => {
      delete el.dataset.reduced;
      delete el.dataset.contained;
      el.style.removeProperty("--fd-zpx-vh");
    };
    const reduce = reducedMotion ?? (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
    if (reduce) {
      el.dataset.reduced = "";
      return clearMode;
    }
    delete el.dataset.reduced;

    type Geo = { cx: number; cy: number; w: number; h: number };
    let geo: Geo[] = [];
    let S = { w: 0, h: 0 };
    let vh = 0;
    let raf = 0;
    let visible = true;
    let shown = -1;
    let lastT = 0;

    const measure = () => {
      vh = sc ? sc.clientHeight : window.innerHeight;
      if (sc) el.style.setProperty("--fd-zpx-vh", `${vh}px`);
      // read final layout with transforms cleared
      cells.current.forEach((c) => c && (c.style.transform = "none"));
      const sr = st.getBoundingClientRect();
      S = { w: sr.width, h: sr.height };
      geo = cells.current.map((c) => {
        if (!c) return { cx: 0, cy: 0, w: 1, h: 1 };
        const r = c.getBoundingClientRect();
        return { cx: r.left - sr.left + r.width / 2, cy: r.top - sr.top + r.height / 2, w: r.width, h: r.height };
      });
    };
    const progress = () => {
      const r = el.getBoundingClientRect();
      const top = sc ? r.top - sc.getBoundingClientRect().top : r.top;
      const range = r.height - vh;
      return range > 0 ? clamp(-top / range) : 0;
    };
    const render = (p: number) => {
      // 0 → .78 : zoom out; .78 → 1 : hold
      const z = ease(clamp(p / 0.78));
      const hero = geo[0];
      if (!hero) return;
      // scale that makes the hero cover the stage
      const cover = Math.max(S.w / hero.w, S.h / hero.h);
      const k = cover + (1 - cover) * z; // current scale of the whole mosaic
      // the mosaic scales around the hero centre, which itself moves to stage centre at start
      const ox = (S.w / 2 - hero.cx) * (1 - z);
      const oy = (S.h / 2 - hero.cy) * (1 - z);
      for (let i = 0; i < geo.length; i++) {
        const c = cells.current[i];
        const g = geo[i];
        if (!c) continue;
        // per-tile stagger: outer tiles lag a bit and drift in (parallax)
        const dx = g.cx - hero.cx;
        const dy = g.cy - hero.cy;
        const lag = i === 0 ? 0 : 0.18 + 0.08 * ((i * 37) % 5) / 4;
        const zi = i === 0 ? z : easeOut(clamp((p / 0.78 - lag) / (1 - lag)));
        const ki = i === 0 ? k : cover * 1.25 + (1 - cover * 1.25) * zi;
        const tx = ox + dx * (k - 1) + dx * (ki - k) * 0.35;
        const ty = oy + dy * (k - 1) + dy * (ki - k) * 0.35;
        c.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${(i === 0 ? k : ki).toFixed(4)})`;
        c.style.opacity = i === 0 ? "1" : clamp(zi * 1.6).toFixed(3);
        const inner = inners.current[i];
        // counter-scale content slightly so the hero art doesn't blow up linearly
        if (inner) inner.style.transform = `scale(${(1 + (i === 0 ? 0.18 : 0.3) * (1 - zi)).toFixed(4)})`;
      }
      if (ov.current) {
        const o = 1 - clamp(p / 0.28);
        ov.current.style.opacity = o.toFixed(3);
        ov.current.style.transform = `translate3d(0,${(-30 * (1 - o)).toFixed(2)}px,0)`;
      }
      if (cap.current) {
        const o = clamp((p - 0.7) / 0.2);
        cap.current.style.opacity = o.toFixed(3);
        cap.current.style.transform = `translate3d(0,${(16 * (1 - o)).toFixed(2)}px,0)`;
      }
      st.style.setProperty("--fd-zpx-r", `${(28 * (0.15 + 0.85 * z)).toFixed(2)}px`);
    };
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
      lastT = t;
      const goal = progress();
      if (shown < 0) shown = goal;
      shown += (goal - shown) * (1 - Math.exp(-dt * 12));
      if (Math.abs(goal - shown) < 0.0003) shown = goal;
      render(shown);
      raf = shown !== goal ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf && visible) {
        lastT = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const onResize = () => {
      measure();
      render(shown < 0 ? progress() : shown);
    };
    measure();
    shown = progress();
    render(shown);
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) kick();
      },
      { root: sc ?? null },
    );
    io.observe(el);
    const ro = new ResizeObserver(onResize);
    ro.observe(st);
    target.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      ro.disconnect();
      target.removeEventListener("scroll", kick);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
      clearMode();
    };
  }, [scrollContainer, tiles.length, reducedMotion]);

  return (
    <section ref={root} className={`fd-zpx${className ? " " + className : ""}`} style={{ ["--fd-zpx-len" as string]: String(length), ...style }}>
      <div className="fd-zpx-pin">
        <div ref={stage} className="fd-zpx-stage">
          <div className="fd-zpx-grid">
            {tiles.slice(0, 7).map((t, i) => (
              <div
                key={i}
                ref={(n) => {
                  cells.current[i] = n;
                }}
                className="fd-zpx-cell"
                data-i={i}
              >
                <div
                  ref={(n) => {
                    inners.current[i] = n;
                  }}
                  className="fd-zpx-inner"
                >
                  {t}
                </div>
              </div>
            ))}
          </div>
          {overlay && (
            <div ref={ov} className="fd-zpx-overlay">
              {overlay}
            </div>
          )}
          {caption && (
            <div ref={cap} className="fd-zpx-caption">
              {caption}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
