"use client";

import { useEffect, useRef, useState } from "react";
import SlimOnScrollHeader from "./component";

const scrollKeys: Array<[number, number]> = [
  [0, 0],
  [0.24, 0.14],
  [0.48, 1.18],
  [0.68, 0.72],
  [0.86, 0.18],
  [1, 0],
];

function smoothStep(value: number) {
  return value * value * (3 - 2 * value);
}

function sampleScroll(progress: number) {
  for (let index = 0; index < scrollKeys.length - 1; index += 1) {
    const [timeA, valueA] = scrollKeys[index];
    const [timeB, valueB] = scrollKeys[index + 1];
    if (progress <= timeB) {
      const span = timeB - timeA;
      const local = span === 0 ? 0 : (progress - timeA) / span;
      return valueA + (valueB - valueA) * smoothStep(local);
    }
  }
  return 0;
}

function usePreviewMotion() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return { rootRef, allowed };
}

export default function Demo() {
  const { rootRef, allowed } = usePreviewMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || allowed === null) return undefined;

    if (!allowed) {
      const frame = requestAnimationFrame(() => {
        scroller.scrollTop = scroller.clientHeight * 0.42;
      });
      return () => cancelAnimationFrame(frame);
    }

    let raf = 0;
    let stopped = false;
    const cycleMs = 7000;
    const startedAt = performance.now();
    const stop = () => {
      stopped = true;
      cancelAnimationFrame(raf);
    };
    const tick = (now: number) => {
      if (stopped) return;
      const progress = ((now - startedAt) % cycleMs) / cycleMs;
      scroller.scrollTop = sampleScroll(progress) * scroller.clientHeight;
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    scroller.addEventListener("wheel", stop, { passive: true });
    scroller.addEventListener("touchstart", stop, { passive: true });
    scroller.addEventListener("pointerdown", stop, { passive: true });
    scroller.addEventListener("keydown", stop);

    return () => {
      stop();
      scroller.removeEventListener("wheel", stop);
      scroller.removeEventListener("touchstart", stop);
      scroller.removeEventListener("pointerdown", stop);
      scroller.removeEventListener("keydown", stop);
    };
  }, [allowed]);

  return (
    <div ref={rootRef} className="css030-demo @container h-full w-full bg-paper text-ink" style={{ boxSizing: "border-box", paddingBottom: "max(58px, 21%)" }}>
      <style>{`
        .css030-demo {
          padding: 1.5cqw;
        }
        .css030-scroll {
          height: 100%;
          min-height: 0;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          border: 1px solid var(--color-rail);
          border-bottom-width: 0.65cqw;
          border-radius: 1.8cqw;
          background: var(--color-white);
          scrollbar-width: none;
        }
        .css030-scroll::-webkit-scrollbar {
          display: none;
        }
        .css030-demo .slim-header {
          --sticky-h: max(44px, 14cqw);
          --sticky-bg: var(--color-white);
          --sticky-line: var(--color-rail);
          --sticky-shrink: .75;
        }
        .css030-demo .slim-header .sticky-row {
          display: flex;
          align-items: center;
          gap: 2.2cqw;
          padding: 0 2.6cqw;
        }
        .css030-demo .slim-logo {
          display: flex;
          align-items: center;
          gap: 1.1cqw;
          margin: 0 auto 0 0;
          font-family: var(--font-display);
          font-size: max(12px, 4cqw);
          font-weight: 800;
          letter-spacing: -0.025em;
          line-height: 1;
          white-space: nowrap;
        }
        .css030-demo .slim-mark {
          width: 2.7cqw;
          min-width: 10px;
          aspect-ratio: 1;
          border: 1px solid var(--color-ink);
          border-radius: 50% 50% 18% 50%;
          background: var(--color-paper);
        }
        .css030-demo .slim-nav {
          display: flex;
          align-items: center;
          gap: 0.5cqw;
        }
        .css030-demo .slim-nav a,
        .css030-demo .slim-book {
          display: inline-flex;
          min-height: 32px;
          align-items: center;
          padding: 0 1.1cqw;
          border-radius: 0.8cqw;
          color: var(--color-ink);
          font-size: max(10px, 3.1cqw);
          font-weight: 700;
          line-height: 1;
          text-decoration: none;
          white-space: nowrap;
        }
        .css030-demo .slim-nav a:hover,
        .css030-demo .slim-book:hover {
          background: var(--color-paper);
        }
        .css030-demo .slim-book {
          border: 1px solid var(--color-ink);
        }
        .css030-article {
          padding: 4cqw 4cqw 8cqw;
        }
        .css030-hint {
          margin: 0 0 2cqw;
          color: var(--color-steel);
          font-size: max(10px, 3cqw);
          font-weight: 650;
          line-height: 1.2;
        }
        .css030-article h1 {
          max-width: 11ch;
          margin: 0;
          font-family: var(--font-display);
          font-size: max(20px, 7.6cqw);
          font-weight: 800;
          letter-spacing: -0.035em;
          line-height: 0.98;
          text-wrap: balance;
        }
        .css030-meta {
          display: flex;
          gap: 1.6cqw;
          margin: 1.5cqw 0 3cqw;
          color: var(--color-steel);
          font-size: max(10px, 3cqw);
          font-weight: 650;
          line-height: 1.2;
        }
        .css030-block {
          min-height: 26cqw;
          margin-top: 2cqw;
          padding: 2.4cqw;
          border: 1px solid var(--color-rail);
          border-radius: 1.4cqw;
          background: var(--color-paper);
        }
        .css030-block h2 {
          margin: 0;
          font-family: var(--font-display);
          font-size: max(14px, 4.7cqw);
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 1.05;
        }
        .css030-block p {
          margin: 1cqw 0 0;
          color: var(--color-steel);
          font-size: max(10px, 3.15cqw);
          font-weight: 600;
          line-height: 1.25;
        }
        .css030-price {
          color: var(--color-ink) !important;
          font-variant-numeric: tabular-nums;
        }
      `}</style>
      <div ref={scrollerRef} className="css030-scroll">
        <SlimOnScrollHeader scrollerRef={scrollerRef} className="slim-header">
          <p className="sticky-logo slim-logo"><span className="slim-mark" aria-hidden="true" />House kitchen</p>
          <nav className="slim-nav" aria-label="Main">
            <a href="#menu">Menu</a>
            <a href="#hours">Hours</a>
          </nav>
          <a className="slim-book" href="#book">Book</a>
        </SlimOnScrollHeader>

        <main className="css030-article">
          <p className="css030-hint">Scroll inside the page. The header slims, steps away, then returns.</p>
          <h1>Tonight at the counter</h1>
          <p className="css030-meta"><span>Dinner</span><span>17:30 to 22:30</span></p>

          <section className="css030-block" id="menu">
            <h2>Wood fired flatbread</h2>
            <p>Leek, soft cheese and thyme. <span className="css030-price">£9.50</span></p>
          </section>
          <section className="css030-block">
            <h2>Baked sea bass</h2>
            <p>Lemon, tomato and green olive. <span className="css030-price">£18</span></p>
          </section>
          <section className="css030-block" id="hours">
            <h2>Hours this week</h2>
            <p>Tuesday to Sunday, 17:30 to 22:30. Closed on Monday.</p>
          </section>
          <section className="css030-block" id="book">
            <h2>Book a table</h2>
            <p>Call 000 000 0000 for tonight or write down allergen needs when you book.</p>
          </section>
        </main>
      </div>
    </div>
  );
}
