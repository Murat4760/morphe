"use client";

// The upstream header comment is kept below for behaviour and support notes.
/**
 * HeroProductStage: a fragrance launch on a dark stage. The bottle stands on
 * its pedestal under a spotlight that follows the pointer (a CSS radial mask
 * over the photograph), a giant backdrop name rolls in per edition, specs
 * tick to their new values and a swatch picker swaps the edition, photo,
 * notes and ambient light.
 *
 * Props: house, editions (id, name, family, swatch, tint, src, notes, conc,
 * sillage, volume, price, batch), defaultEdition, onReserve.
 * CSS vars: --fd-pst-stage, --fd-pst-ink, --fd-pst-tint (per edition).
 *
 * Browser support: all evergreen browsers (mask-image, unprefixed and
 * -webkit-). Pointer Events; on touch the light follows your finger.
 * Motion: spotlight eased by a spring (k 380, c 30) in rAF, paused off-screen
 * and in hidden tabs; numbers tick over 700ms. prefers-reduced-motion keeps
 * the spotlight centred and swaps values instantly.
 * Accessibility: the edition picker is a radiogroup with roving tabindex
 * (arrow keys, Home, End). Spec changes are announced politely.
 */
import { useEffect, useRef, useState } from "react";
import "./hero-product-stage.css";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";

export interface StageEdition {
  id: string;
  name: string;
  family: string;
  swatch: string;
  tint: string;
  src: string;
  alt: string;
  notes: { top: string; heart: string; base: string };
  conc: number;
  sillage: number;
  volume: number;
  price: number;
  batch: string;
}

export interface HeroProductStageProps {
  house: string;
  editions: StageEdition[];
  defaultEdition?: string;
  currency?: string;
  onReserve?: (edition: StageEdition) => void;
  /** Normalised spotlight target in percentages, for self-contained previews. */
  demoPointer?: { x: number; y: number } | null;
}

function useTicker(value: number, reduce: boolean) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduce) {
      setShown(value);
      from.current = value;
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      const e = 1 - Math.pow(1 - t, 3);
      const v = a + (value - a) * e;
      setShown(v);
      from.current = v;
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce]);
  return Math.round(shown);
}

export function HeroProductStage({
  house,
  editions,
  defaultEdition,
  currency = "€",
  onReserve,
  demoPointer = null,
}: HeroProductStageProps) {
  const [activeId, setActiveId] = useState(defaultEdition ?? editions[0].id);
  const [reduce, setReduce] = useState(false);
  const [reserved, setReserved] = useState<string | null>(null);
  const idx = Math.max(0, editions.findIndex((e) => e.id === activeId));
  const ed = editions[idx];
  const stageRef = useRef<HTMLDivElement>(null);
  const demoPointerRef = useRef(demoPointer);
  demoPointerRef.current = demoPointer;
  const demoKickRef = useRef<(() => void) | null>(null);
  const radios = useRef<(HTMLButtonElement | null)[]>([]);

  const conc = useTicker(ed.conc, reduce);
  const sillage = useTicker(ed.sillage, reduce);
  const price = useTicker(ed.price, reduce);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(query.matches && !stageRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // pointer-driven spotlight with a spring
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches && !el.closest("[data-preview-item]")) return;
    let tx = 50, ty = 46, x = 50, y = 46, vx = 0, vy = 0;
    let raf = 0;
    let last = performance.now();
    let visible = true;
    let settled = true;
    const onMove = (e: PointerEvent) => {
      if (demoPointerRef.current) return;
      const photo = el.querySelector(".fd-pst-photo") as HTMLElement | null;
      const r = (photo ?? el).getBoundingClientRect();
      tx = Math.min(105, Math.max(-5, ((e.clientX - r.left) / r.width) * 100));
      ty = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100));
      kick();
    };
    const onLeave = () => {
      tx = 50; ty = 46;
      kick();
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      vx += (380 * (tx - x) - 30 * vx) * dt;
      vy += (380 * (ty - y) - 30 * vy) * dt;
      x += vx * dt;
      y += vy * dt;
      el.style.setProperty("--fd-pst-x", `${x.toFixed(2)}%`);
      el.style.setProperty("--fd-pst-y", `${y.toFixed(2)}%`);
      settled = Math.abs(tx - x) < 0.05 && Math.abs(ty - y) < 0.05 && Math.abs(vx) + Math.abs(vy) < 0.05;
      if (!settled && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const applyDemoPointer = () => {
      const point = demoPointerRef.current;
      if (!point) return;
      tx = point.x;
      ty = point.y;
      kick();
    };
    demoKickRef.current = applyDemoPointer;
    applyDemoPointer();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !settled) kick();
    });
    io.observe(el);
    const section = el.closest(".fd-pst") as HTMLElement | null;
    const target = section ?? el;
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerdown", onMove);
    target.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerdown", onMove);
      target.removeEventListener("pointerleave", onLeave);
      demoKickRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (demoPointer) demoKickRef.current?.();
  }, [demoPointer]);

  const select = (i: number, focus = false) => {
    const n = (i + editions.length) % editions.length;
    setActiveId(editions[n].id);
    setReserved(null);
    if (focus) radios.current[n]?.focus();
  };

  const onKey = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); select(idx + 1, true); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); select(idx - 1, true); }
    else if (e.key === "Home") { e.preventDefault(); select(0, true); }
    else if (e.key === "End") { e.preventDefault(); select(editions.length - 1, true); }
  };

  return (
    <section
      className="fd-pst"
      style={{ ["--fd-pst-tint" as string]: ed.tint }}
      aria-label={`${house} ${ed.name}`}
    >

      <div className="fd-pst-grid">
        <div className="fd-pst-intro">
          <h1 className="fd-pst-name">
            <span className="fd-pst-house">{house}</span>
            <span key={ed.id} className="fd-pst-roll">{ed.name}</span>
          </h1>
          <p className="fd-pst-family">{ed.family}</p>
          <dl className="fd-pst-notes">
            <div className="fd-pst-note"><dt>First</dt><dd key={ed.id + "t"}>{ed.notes.top}</dd></div>
            <div className="fd-pst-note"><dt>Middle</dt><dd key={ed.id + "h"}>{ed.notes.heart}</dd></div>
            <div className="fd-pst-note"><dt>Finish</dt><dd key={ed.id + "b"}>{ed.notes.base}</dd></div>
          </dl>
        </div>

        <div ref={stageRef} className="fd-pst-stage">
          <p className="fd-pst-backdrop" aria-hidden="true">
            <span key={ed.id}>{ed.name.split(" ")[0]}</span>
          </p>
          <div className="fd-pst-beam" aria-hidden="true" />
          <div className="fd-pst-photo">
            {editions.map((e, i) => (
              <img
                key={e.id}
                className={`fd-pst-img${i === idx ? " is-on" : ""}`}
                src={e.src}
                alt={i === idx ? e.alt : ""}
                aria-hidden={i === idx ? undefined : true}
                width={1200}
                height={1500}
                loading={i === 0 ? "eager" : "lazy"}
              />
            ))}
          </div>
          <div className="fd-pst-floor" aria-hidden="true" />
          <p className="fd-pst-batch">{ed.batch}</p>
        </div>

        <div className="fd-pst-side">
          <div className="fd-pst-picker">
            <p className="fd-pst-label" id="fd-pst-ed-label">Edition</p>
            <div className="fd-pst-swatches" role="radiogroup" aria-labelledby="fd-pst-ed-label" onKeyDown={onKey}>
              {editions.map((e, i) => (
                <button
                  key={e.id}
                  ref={(el) => {
                    radios.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={i === idx}
                  tabIndex={i === idx ? 0 : -1}
                  className="fd-pst-sw"
                  style={{ ["--fd-pst-sw" as string]: e.swatch }}
                  onClick={() => select(i)}
                >
                  <span className="fd-pst-dot" aria-hidden="true" />
                  <span className="fd-pst-sw-name">{e.name}</span>
                </button>
              ))}
            </div>
          </div>

          <dl className="fd-pst-specs" aria-live="polite">
            <div className="fd-pst-spec"><dt>Sweetness</dt><dd><b>{conc}</b>%</dd></div>
            <div className="fd-pst-spec"><dt>Strength</dt><dd><b>{sillage}</b>/10</dd></div>
            <div className="fd-pst-spec"><dt>Serve</dt><dd><b>{ed.volume}</b> ml</dd></div>
          </dl>

          <div className="fd-pst-buy">
            <p className="fd-pst-price"><span>{currency}</span>{price}</p>
            <button
              type="button"
              className={`fd-pst-cta${reserved === ed.id ? " is-done" : ""}`}
              onClick={() => {
                setReserved(ed.id);
                onReserve?.(ed);
              }}
            >
              {reserved === ed.id ? "Added to the round" : `Order ${ed.name}`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
