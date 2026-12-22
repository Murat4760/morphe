"use client";

/**
 * HorizontalPinGallery, vertical scroll drives a horizontal track. The
 * section pins (position: sticky) while a row of large cards slides sideways;
 * each card's artwork counter-moves inside its frame for parallax, and a
 * counter + progress bar track the active card.
 *
 * Props:
 * - items: { title, meta, year, art: ReactNode, caption? }[]
 * - heading: ReactNode shown in the pinned header (left).
 * - parallax: px of inner art travel per card (default 80).
 * - scrollContainer: optional ref; otherwise nearest scrollable ancestor.
 * CSS vars: --fd-hpg-bg, --fd-hpg-ink, --fd-hpg-card-w, --fd-hpg-gap.
 *
 * Browser support: evergreen (sticky + transforms). The section height is
 * computed from the track width so the scroll distance always matches.
 * Accessibility: cards are articles in DOM order; the track is reachable by
 * keyboard (Tab focuses each card and scrolls it into view). Reduced motion:
 * no pinning, the track becomes a native horizontal scroller with snap.
 */
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import "./horizontal-pin.css";

export type GalleryItem = { title: string; meta: string; year: string; art: ReactNode; caption?: string };

export interface HorizontalPinGalleryProps {
  items: GalleryItem[];
  heading?: ReactNode;
  parallax?: number;
  scrollContainer?: RefObject<HTMLElement | null>;
  className?: string;
  style?: CSSProperties;
}

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

function findScrollParent(el: HTMLElement): HTMLElement | null {
  let p = el.parentElement;
  while (p && p !== document.body && p !== document.documentElement) {
    const oy = getComputedStyle(p).overflowY;
    if ((oy === "auto" || oy === "scroll" || oy === "overlay") && p.scrollHeight > p.clientHeight + 1) return p;
    p = p.parentElement;
  }
  return null;
}

export function HorizontalPinGallery({ items, heading, parallax = 80, scrollContainer, className, style }: HorizontalPinGalleryProps) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const arts = useRef<(HTMLDivElement | null)[]>([]);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const bar = useRef<HTMLSpanElement>(null);
  const [idx, setIdx] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const el = root.current;
    const tr = track.current;
    if (!el || !tr) return;
    const sc = scrollContainer?.current ?? findScrollParent(el);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches && !el.closest("[data-preview-item]")) {
      const vh = sc ? sc.clientHeight : window.innerHeight;
      const vw = tr.parentElement ? tr.parentElement.clientWidth : window.innerWidth;
      el.style.setProperty("--fd-hpg-vh", `${vh}px`);
      el.style.setProperty("--fd-hpg-vw", `${vw}px`);
      setReduced(true);
      return;
    }
    const target: HTMLElement | Window = sc ?? window;
    let dist = 0;
    let vh = 0;
    let vw = 0;
    let cardW = 0;
    let offsets: number[] = [];
    let raf = 0;
    let visible = true;
    let shown = -1;
    let lastT = 0;
    let cur = -1;

    const measure = () => {
      vh = sc ? sc.clientHeight : window.innerHeight;
      vw = tr.parentElement ? tr.parentElement.clientWidth : window.innerWidth;
      el.style.setProperty("--fd-hpg-vw", `${vw}px`);
      dist = Math.max(0, tr.scrollWidth - vw);
      el.style.height = `${Math.round(vh + dist)}px`;
      el.style.setProperty("--fd-hpg-vh", `${vh}px`);
      offsets = cards.current.map((c) => (c ? c.offsetLeft : 0));
      cardW = cards.current[0]?.offsetWidth ?? 1;
    };
    const progress = () => {
      const r = el.getBoundingClientRect();
      const top = sc ? r.top - sc.getBoundingClientRect().top : r.top;
      return dist > 0 ? clamp(-top / dist) : 0;
    };
    const render = (p: number) => {
      const x = -p * dist;
      tr.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      for (let i = 0; i < arts.current.length; i++) {
        const a = arts.current[i];
        if (!a) continue;
        // card centre relative to viewport centre, in card widths
        const c = (offsets[i] + x + cardW / 2 - vw / 2) / (cardW || 1);
        if (c < -2.5 || c > 2.5) continue;
        a.style.transform = `translate3d(${(-c * parallax).toFixed(2)}px,0,0) scale(1.18)`;
      }
      if (bar.current) bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
      const k = Math.round(p * (items.length - 1));
      if (k !== cur) {
        cur = k;
        setIdx(k);
      }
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
    // keyboard: focusing a card scrolls the page so that card is centred
    const onFocus = (e: FocusEvent) => {
      const i = cards.current.indexOf(e.target as HTMLElement);
      if (i < 0 || dist <= 0) return;
      const p = clamp((offsets[i] + cardW / 2 - vw / 2) / dist);
      const r = el.getBoundingClientRect();
      const top = sc ? r.top - sc.getBoundingClientRect().top : r.top;
      const y = (sc ? sc.scrollTop : window.scrollY) + top + p * dist;
      tr.parentElement?.scrollTo?.(0, 0);
      if (sc) sc.scrollTo({ top: y });
      else window.scrollTo({ top: y });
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
    ro.observe(tr);
    target.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", onResize);
    tr.addEventListener("focusin", onFocus);
    return () => {
      io.disconnect();
      ro.disconnect();
      target.removeEventListener("scroll", kick);
      window.removeEventListener("resize", onResize);
      tr.removeEventListener("focusin", onFocus);
      if (raf) cancelAnimationFrame(raf);
      el.style.height = "";
    };
  }, [scrollContainer, parallax, items.length]);

  const n = String(items.length).padStart(2, "0");
  return (
    <section ref={root} className={`fd-hpg${className ? " " + className : ""}`} data-reduced={reduced ? "" : undefined} style={style}>
      <div className="fd-hpg-pin">
        <header className="fd-hpg-head">
          <div className="fd-hpg-heading">{heading}</div>
          <div className="fd-hpg-count" aria-live="polite">
            <span className="fd-hpg-count-now">
              <span className="fd-hpg-roll" style={{ transform: `translate3d(0,${-idx}em,0)` }}>
                {items.map((_, i) => (
                  <span key={i} className="fd-hpg-roll-n">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                ))}
              </span>
            </span>
            <span className="fd-hpg-count-of">/ {n}</span>
          </div>
        </header>
        <div className="fd-hpg-viewport">
          <div ref={track} className="fd-hpg-track">
            {items.map((it, i) => (
              <article
                key={it.title}
                ref={(node) => {
                  cards.current[i] = node;
                }}
                className="fd-hpg-card"
                tabIndex={0}
                data-on={i === idx ? "" : undefined}
                aria-label={`${it.title}, ${it.meta}, ${it.year}`}
              >
                <div className="fd-hpg-frame">
                  <div
                    ref={(node) => {
                      arts.current[i] = node;
                    }}
                    className="fd-hpg-art"
                  >
                    {it.art}
                  </div>
                  {it.caption && <span className="fd-hpg-cap">{it.caption}</span>}
                </div>
                <div className="fd-hpg-info">
                  <span className="fd-hpg-i">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="fd-hpg-title">{it.title}</h3>
                  <span className="fd-hpg-meta">{it.meta}</span>
                  <span className="fd-hpg-year">{it.year}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="fd-hpg-foot" aria-hidden="true">
          <span className="fd-hpg-bar">
            <span ref={bar} className="fd-hpg-bar-fill" />
          </span>
        </div>
      </div>
    </section>
  );
}

export default HorizontalPinGallery;
