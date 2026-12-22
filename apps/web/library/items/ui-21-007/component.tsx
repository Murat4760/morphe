"use client";

/**
 * HoverRevealCard, a profile/media card with eight interchangeable hover
 * transitions. Pass one piece of artwork as `media`; the card renders a muted
 * (greyscale) base and a full-colour reveal, and the chosen transition moves
 * between them while an info overlay slides in.
 *
 * Effects: "blob" (organic morph reveal), "diagonal" (corner wipe with sheen),
 * "strips" (vertical shutters sweep through), "pixels" (mosaic dissolve),
 * "iris" (circle opens from the cursor), "slices" (rows slide in from
 * alternating sides), "focus" (blur to sharp + info panel), "liquid" (an SVG
 * displacement lens that bulges under the cursor).
 *
 * Props: effect, media, name, role, caption, info (ReactNode), accent.
 * CSS vars: --fd-ht-accent, --fd-ht-radius, --fd-ht-ink.
 *
 * Browser support: evergreen. "blob" uses @property (falls back to an instant
 * swap without it). "liquid" uses an SVG filter on HTML (Chromium, Firefox;
 * Safari shows the crossfade only).
 * Accessibility: cards are focusable and the reveal state also follows
 * keyboard focus; on touch, a tap toggles it. Reduced motion swaps state with
 * a ≤120ms fade.
 *
 * Demo images: /img/people/p1.webp … p8.webp (placeholder portraits, included in
 * the repo's public/img/people, copy them next to your page or swap in your own).
 */
import { useEffect, useId, useRef, useState } from "react";
import "./hover-transitions.css";
import type { CSSProperties, ReactNode } from "react";

export type HoverEffect = "blob" | "diagonal" | "strips" | "pixels" | "iris" | "slices" | "focus" | "liquid";

export interface HoverRevealCardProps {
  effect: HoverEffect;
  media: ReactNode;
  name: string;
  role: string;
  caption?: string;
  info?: ReactNode;
  accent?: string;
  className?: string;
  style?: CSSProperties;
  forceActive?: boolean;
}

const PIX_COLS = 6;
const PIX_ROWS = 8;
// deterministic pseudo-random delays so SSR and client markup match
const pixDelay = (i: number) => {
  const x = Math.sin(i * 91.7 + 13.3) * 43758.5453;
  return Math.round((x - Math.floor(x)) * 220);
};

function bulgeMap(): string {
  const n = 256;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(n, n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = (x / (n - 1)) * 2 - 1;
      const dy = (y / (n - 1)) * 2 - 1;
      const d = Math.min(1, Math.hypot(dx, dy));
      const f = d < 1 ? Math.pow(1 - d * d, 1.6) : 0;
      const i = (y * n + x) * 4;
      // sample toward the centre → magnified lens
      img.data[i] = 128 - dx * f * 127;
      img.data[i + 1] = 128 - dy * f * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

export function HoverRevealCard({ effect, media, name, role, caption, info, accent = "#0A84FF", className, style, forceActive }: HoverRevealCardProps) {
  const ref = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const feImg = useRef<SVGFEImageElement>(null);
  const feDisp = useRef<SVGFEDisplacementMapElement>(null);
  const [on, setOn] = useState(false);
  const [touched, setTouched] = useState(false);
  const active = on || forceActive === true;
  const fid = `fd-ht-f${useId().replace(/:/g, "")}`;
  const lens = useRef({ on: false, x: 0, y: 0, s: 0, v: 0, raf: 0, last: 0, reduced: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    lens.current.reduced = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (effect === "liquid" && feImg.current && !lens.current.reduced) {
      const url = bulgeMap();
      feImg.current.setAttribute("href", url);
      feImg.current.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", url);
    }
    return () => cancelAnimationFrame(lens.current.raf);
  }, [effect]);

  const LENS = 180;
  const placeLens = () => {
    const L = lens.current;
    if (!feImg.current || !feDisp.current) return;
    feImg.current.setAttribute("x", String(L.x - LENS / 2));
    feImg.current.setAttribute("y", String(L.y - LENS / 2));
    feDisp.current.setAttribute("scale", (L.s * 64).toFixed(2));
  };
  const tickLens = (t: number) => {
    const L = lens.current;
    const dt = Math.min(0.032, (t - L.last) / 1000 || 0.016);
    L.last = t;
    const goal = L.on ? 1 : 0;
    for (let i = 0; i < 2; i++) {
      const h = dt / 2;
      L.v += (-380 * (L.s - goal) - 30 * L.v) * h;
      L.s += L.v * h;
    }
    placeLens();
    if (Math.abs(L.s - goal) < 0.002 && Math.abs(L.v) < 0.002) {
      L.s = goal;
      placeLens();
      L.raf = 0;
    } else L.raf = requestAnimationFrame(tickLens);
  };
  const kickLens = () => {
    const L = lens.current;
    if (effect !== "liquid" || L.reduced) return;
    if (!L.raf) {
      L.last = performance.now();
      L.raf = requestAnimationFrame(tickLens);
    } else placeLens();
  };

  const point = (cx: number, cy: number) => {
    const m = mediaRef.current;
    if (!m) return;
    const r = m.getBoundingClientRect();
    const x = cx - r.left;
    const y = cy - r.top;
    m.style.setProperty("--fd-ht-x", `${x.toFixed(1)}px`);
    m.style.setProperty("--fd-ht-y", `${y.toFixed(1)}px`);
    m.style.setProperty("--fd-ht-px", `${((x / r.width) * 100).toFixed(1)}%`);
    m.style.setProperty("--fd-ht-py", `${((y / r.height) * 100).toFixed(1)}%`);
    lens.current.x = x;
    lens.current.y = y;
  };
  const center = () => {
    const m = mediaRef.current;
    if (!m) return;
    const r = m.getBoundingClientRect();
    point(r.left + r.width / 2, r.top + r.height / 2);
  };
  const set = (v: boolean) => {
    setTouched(true);
    setOn(v);
    lens.current.on = v;
    kickLens();
  };

  return (
    <article
      ref={ref}
      tabIndex={0}
      className={`fd-ht${className ? " " + className : ""}`}
      data-fx={effect}
      data-on={active ? "" : undefined}
      data-touched={touched ? "" : undefined}
      aria-label={`${name}, ${role}`}
      style={{ ["--fd-ht-accent" as string]: accent, ...style }}
      onPointerEnter={(e) => {
        if (e.pointerType === "touch") return;
        point(e.clientX, e.clientY);
        set(true);
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        point(e.clientX, e.clientY);
        if (effect === "liquid") kickLens();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "touch") return;
        point(e.clientX, e.clientY);
        set(false);
      }}
      onPointerUp={(e) => {
        if (e.pointerType !== "touch") return;
        point(e.clientX, e.clientY);
        set(!on);
      }}
      onFocus={(e) => {
        if (!e.currentTarget.matches(":focus-visible")) return;
        center();
        set(true);
      }}
      onBlur={() => set(false)}
    >
      <div
        ref={mediaRef}
        className="fd-ht-media"
        style={effect === "liquid" ? { filter: `url(#${fid})` } : undefined}
      >
        {effect === "liquid" && (
          <svg className="fd-ht-defs" aria-hidden="true" width="0" height="0">
            <filter id={fid} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feFlood floodColor="rgb(128,128,128)" result="flat" />
              <feImage ref={feImg} result="lens" x="-200" y="-200" width={LENS} height={LENS} preserveAspectRatio="none" />
              <feComposite in="lens" in2="flat" operator="over" result="map" />
              <feDisplacementMap ref={feDisp} in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </svg>
        )}
        <div className="fd-ht-layer fd-ht-base" aria-hidden="true">
          {media}
        </div>

        {effect === "slices" ? (
          [0, 1, 2].map((i) => (
            <div key={i} className="fd-ht-slice" data-i={i} aria-hidden="true">
              <div className="fd-ht-slice-art">{media}</div>
            </div>
          ))
        ) : effect === "blob" ? (
          <>
            <div className="fd-ht-layer fd-ht-blob fd-ht-blob-lead" aria-hidden="true" />
            <div className="fd-ht-layer fd-ht-blob fd-ht-reveal" aria-hidden="true">
              {media}
            </div>
          </>
        ) : (
          <div className="fd-ht-layer fd-ht-reveal" aria-hidden="true">
            {media}
          </div>
        )}

        {effect === "diagonal" && <span className="fd-ht-sheen" aria-hidden="true" />}
        {effect === "iris" && <span className="fd-ht-ring" aria-hidden="true" />}
        {effect === "liquid" && <span className="fd-ht-drop" aria-hidden="true" />}
        {effect === "strips" && (
          <div className="fd-ht-strips" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="fd-ht-strip" style={{ ["--i" as string]: i }} />
            ))}
          </div>
        )}
        {effect === "pixels" && (
          <div className="fd-ht-pix" aria-hidden="true">
            {Array.from({ length: PIX_COLS * PIX_ROWS }, (_, i) => (
              <span key={i} className="fd-ht-tile" style={{ ["--d" as string]: `${pixDelay(i)}ms` }} />
            ))}
          </div>
        )}

        {info && <div className="fd-ht-info">{info}</div>}
      </div>
      <div className="fd-ht-meta">
        <div className="fd-ht-who">
          <h3 className="fd-ht-name">{name}</h3>
          <p className="fd-ht-role">{role}</p>
        </div>
        {caption && <span className="fd-ht-cap">{caption}</span>}
      </div>
    </article>
  );
}

export default HoverRevealCard;
