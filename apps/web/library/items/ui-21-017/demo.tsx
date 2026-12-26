"use client";

import { useEffect, useRef, useState } from "react";
import { BookingNav } from "./component";

const links = [
  { label: "Menu", href: "#menu" },
  { label: "Drinks", href: "#drinks" },
  { label: "Hours", href: "#hours" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scroller, setScroller] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setScroller(scrollRef.current);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const el = scrollRef.current;
    if (!root || !el) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches && !root.closest("[data-preview-item]");
    if (reduced) return undefined;
    let stopped = false;
    const timers = [
      window.setTimeout(() => !stopped && el.scrollTo({ top: Math.max(70, el.clientHeight * 0.32), behavior: "smooth" }), 520),
      window.setTimeout(() => !stopped && el.scrollTo({ top: Math.max(24, el.clientHeight * 0.12), behavior: "smooth" }), 1260),
    ];
    const stop = () => {
      stopped = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
    root.addEventListener("pointerdown", stop, true);
    root.addEventListener("keydown", stop, true);
    return () => {
      stop();
      root.removeEventListener("pointerdown", stop, true);
      root.removeEventListener("keydown", stop, true);
    };
  }, []);

  return (
    <div ref={rootRef} className="booking-demo relative h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .booking-demo { container-type: inline-size; }
        .booking-demo .fd-bkn { font-size: 2.2cqw; }
        .booking-demo .fd-bkn-bar, .booking-demo .fd-bkn[data-solid] .fd-bkn-bar { height: max(44px, 11cqw); padding: 0 2cqw; }
        .booking-demo .fd-bkn-links { display: none; }
        .booking-demo .fd-bkn-bar { grid-template-columns: minmax(0, 1fr) auto; }
        .booking-demo .fd-bkn-brand { align-items: flex-start; padding-left: 0; min-width: 0; }
        .booking-demo .fd-bkn-word, .booking-demo .fd-bkn[data-solid] .fd-bkn-word { font-size: 4.3cqw; }
        .booking-demo .fd-bkn-place { font-size: 1.25cqw; letter-spacing: .14em; }
        .booking-demo .fd-bkn-pill { display: flex; }
        .booking-demo .fd-bkn-seg { padding: .8cqw 1.4cqw; }
        .booking-demo .fd-bkn-seg small { font-size: max(5px, 1.25cqw); }
        .booking-demo .fd-bkn-seg b { font-size: max(7px, 2.25cqw); }
        .booking-demo .fd-bkn-reserve { font-size: max(7px, 1.9cqw); padding-inline: 2.2cqw; }
        .booking-demo .fd-bkn-ann { min-height: 34px; font-size: 1.7cqw; padding-inline: 3cqw; }
        .booking-demo .fd-bkn-pop { width: min(88cqw, 360px); }
        .booking-demo .fd-bkn-burger, .booking-demo .fd-bkn-mreserve { display: none; }
        @container (max-width: 360px) {
          .booking-demo .fd-bkn-place { display: none; }
          .booking-demo .fd-bkn-word, .booking-demo .fd-bkn[data-solid] .fd-bkn-word { font-size: 3.7cqw; }
          .booking-demo .fd-bkn-seg { padding: .6cqw .8cqw; }
        }
        .booking-scroll { height: 100%; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
        .booking-hero { position: relative; height: 122%; overflow: hidden; background: #17191a; }
        .booking-hero img { width: 100%; height: 100%; object-fit: cover; display: block; opacity: .82; }
        .booking-hero-copy { position: absolute; left: 5%; right: 5%; bottom: calc(18.1% + 56px); color: white; text-shadow: 0 2px 18px rgb(0 0 0 / .7); }
        .booking-hero-copy h2 { margin: 0 0 8px; font: 750 6cqw/1 var(--font-sans); letter-spacing: -.03em; text-wrap: balance; }
        .booking-hero-copy p { margin: 0; font: 600 2.2cqw/1.35 var(--font-sans); }
        .booking-section { min-height: 520px; padding: 64px 7% 90px; background: var(--color-paper); color: var(--color-ink); }
        .booking-section h3 { margin: 0 0 10px; font: 750 4.5cqw/1.1 var(--font-sans); }
        .booking-section p { max-width: 34em; margin: 0 0 14px; font: 500 2.3cqw/1.45 var(--font-sans); color: var(--color-steel); }
        .booking-section dl { display: grid; grid-template-columns: auto 1fr; gap: 5px 18px; margin: 18px 0 0; font: 650 2.2cqw/1.3 var(--font-sans); }
        .booking-section dt { color: var(--color-steel); }
        .booking-section dd { margin: 0; font-variant-numeric: tabular-nums; }
      `}</style>
      <div ref={scrollRef} className="booking-scroll">
        <section className="booking-hero" aria-label="Dining room">
          <img src="/library/samples/06.webp" alt="Dining room with candles and set tables" width={1200} height={900} />
          <div className="booking-hero-copy">
            <h2>Dinner in a candlelit room</h2>
            <p>Set menu £38 per guest · served Tuesday to Saturday</p>
          </div>
        </section>
        <section className="booking-section" id="menu">
          <h3>Book the evening menu</h3>
          <p>Four courses with bread, vegetables from the market and a choice of fish or pepper steak. Tell the team about allergies when you book.</p>
          <dl>
            <dt>Lunch</dt><dd>12:00–15:00</dd>
            <dt>Dinner</dt><dd>18:00–22:00</dd>
            <dt>Phone</dt><dd>000 000 0000</dd>
          </dl>
        </section>
      </div>
      <BookingNav
        hotel="Restaurant"
        place="Booking desk"
        announcement=""
        links={links}
        month={{ year: 2026, index: 11 }}
        rates={(day) => (day === 24 || day === 25 || day === 31 ? 0 : day % 6 === 0 ? 42 : 38)}
        soldOut={[24, 25, 31]}
        defaultRange={[12, 12]}
        currency="£"
        scrollContainer={scroller}
      />
    </div>
  );
}
