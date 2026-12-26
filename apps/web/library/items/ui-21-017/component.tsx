"use client";

/**
 * BookingNav, a boutique hotel header. A dismissible announcement bar sits
 * above a transparent nav laid over a full-bleed photograph. Once the page
 * scrolls the nav turns solid, hides while you scroll down and comes back
 * the moment you scroll up. On the right a compact "Dates · Guests ·
 * Reserve" pill opens a range calendar (with nightly rates and sold-out
 * nights) and a guest stepper.
 *
 * Props: hotel, place, announcement, links, month (year, monthIndex),
 * rates (day → price), soldOut (days), defaultRange, currency, onReserve.
 * CSS vars: --fd-bkn-cream, --fd-bkn-sea, --fd-bkn-terra.
 *
 * Behaviour: the header is `position: fixed`; put it before a full-bleed
 * hero. It reads window scroll.
 * Browser support: all evergreen browsers (backdrop-filter on the pill
 * degrades to a solid tint).
 * Accessibility: popover triggers have aria-expanded/aria-controls; the
 * calendar is a grid of buttons with arrow-key movement, aria-pressed on
 * chosen nights and labels such as "Saturday 12 December, €340"; Escape
 * closes and returns focus. The mobile menu is a modal dialog with a focus
 * trap. The announcement close button moves focus to the hotel name.
 * Reduced motion: no slide on hide/show, popovers appear instantly.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./booking-nav.css";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";

export interface BookingNavProps {
  hotel?: string;
  place?: string;
  announcement?: string;
  links?: { label: string; href: string }[];
  month?: { year: number; index: number };
  rates?: (day: number) => number;
  soldOut?: number[];
  defaultRange?: [number, number];
  currency?: string;
  onReserve?: (r: { from: number; to: number; adults: number; children: number }) => void;
  className?: string;
  /** Embedded scroller to observe instead of window. */
  scrollContainer?: HTMLElement | null;
}

const LINKS = [
  { label: "Rooms", href: "#rooms" },
  { label: "Terrace", href: "#terrace" },
  { label: "Kitchen", href: "#kitchen" },
  { label: "Journal", href: "#journal" },
];
const SOLD: number[] = [];
const MONTH = { year: 2026, index: 11 };
const RANGE: [number, number] = [12, 12];
const rate = () => 0;
const WD = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export function BookingNav({
  hotel = "Restaurant",
  place = "Booking desk",
  announcement = "",
  links = LINKS,
  month = MONTH,
  rates = rate,
  soldOut = SOLD,
  defaultRange = RANGE,
  currency = "€",
  onReserve,
  className,
  scrollContainer = null,
}: BookingNavProps) {
  const uid = useId();
  const root = useRef<HTMLElement>(null);
  const ann = useRef<HTMLDivElement>(null);
  const brand = useRef<HTMLAnchorElement>(null);
  const datesBtn = useRef<HTMLButtonElement>(null);
  const guestsBtn = useRef<HTMLButtonElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [annOpen, setAnnOpen] = useState(true);
  const [annH, setAnnH] = useState(0);
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [panel, setPanel] = useState<null | "dates" | "guests">(null);
  const [menu, setMenu] = useState(false);
  const [range, setRange] = useState<[number, number | null]>(defaultRange);
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
  const [focusDay, setFocusDay] = useState(defaultRange[0]);
  const [sent, setSent] = useState(false);

  useLayoutEffect(() => {
    const el = ann.current;
    if (!el) return;
    const set = () => setAnnH(annOpen ? el.offsetHeight : 0);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [annOpen]);

  // Solid after the hero top, hide on scroll down, show on scroll up.
  useEffect(() => {
    const target: HTMLElement | Window = scrollContainer ?? window;
    const read = () => (scrollContainer ? scrollContainer.scrollTop : window.scrollY);
    let last = read(), raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = read();
        setSolid(y > 24);
        if (y < 120) setHidden(false);
        else if (y > last + 6) setHidden(true);
        else if (y < last - 6) setHidden(false);
        last = y;
      });
    };
    on();
    target.addEventListener("scroll", on, { passive: true });
    return () => {
      target.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, [scrollContainer]);

  // Popover: Escape, outside click, focus.
  useEffect(() => {
    if (!panel) return;
    const opener = panel === "dates" ? datesBtn.current : guestsBtn.current;
    window.setTimeout(() => {
      const p = pop.current;
      (p?.querySelector<HTMLElement>(`[data-day="${focusDay}"]`) ?? p?.querySelector<HTMLElement>("button"))?.focus();
    }, 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPanel(null);
        opener?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!pop.current?.contains(t) && !datesBtn.current?.contains(t) && !guestsBtn.current?.contains(t)) setPanel(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [panel]); // eslint-disable-line react-hooks/exhaustive-deps

  // Mobile menu.
  useEffect(() => {
    if (!menu) return;
    const s = sheet.current;
    window.setTimeout(() => s?.querySelector<HTMLElement>("a,button")?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        burger.current?.focus();
      }
      if (e.key === "Tab" && s) {
        const f = Array.from(s.querySelectorAll<HTMLElement>("a,button")).filter((x) => x.offsetParent !== null);
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    };
    const closeWhenWide = () => {
      if ((root.current?.clientWidth ?? 0) > 900) setMenu(false);
    };
    closeWhenWide();
    const observer = new ResizeObserver(closeWhenWide);
    if (root.current) observer.observe(root.current);
    document.addEventListener("keydown", onKey);
    return () => {
      observer.disconnect();
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  // Calendar maths (UTC, no "now", so server and client agree).
  const first = new Date(Date.UTC(month.year, month.index, 1));
  const days = new Date(Date.UTC(month.year, month.index + 1, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7;
  const monthName = first.toLocaleString("en-GB", { month: "long", timeZone: "UTC" });
  const monShort = first.toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
  const dayName = (d: number) => new Date(Date.UTC(month.year, month.index, d)).toLocaleString("en-GB", { weekday: "long", timeZone: "UTC" });
  const [from, to] = range;
  const guestCount = adults + kids;
  const total = rates(from) * guestCount;

  const pickDay = (d: number) => {
    if (soldOut.includes(d)) return;
    setRange([d, d]);
    setFocusDay(d);
  };
  const gridKey = (e: ReactKeyboardEvent) => {
    const m: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (!(e.key in m)) return;
    e.preventDefault();
    const n = Math.min(days, Math.max(1, focusDay + m[e.key]));
    setFocusDay(n);
    (e.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-day="${n}"]`)?.focus();
  };

  const dateLabel = `${from} ${monShort}`;
  const guestLabel = `${adults + kids} ${adults + kids === 1 ? "guest" : "guests"}`;
  const reserve = () => {
    if (!to) {
      setPanel("dates");
      return;
    }
    onReserve?.({ from, to, adults, children: kids });
    setSent(true);
    setPanel(null);
    window.setTimeout(() => setSent(false), 2600);
  };

  const calendar = (
    <div className="fd-bkn-cal">
      <div className="fd-bkn-calhead">
        <b>{monthName} {month.year}</b>
        <span>{to ? `${guestCount} ${guestCount === 1 ? "guest" : "guests"} · ${currency}${total.toLocaleString("en-GB")}` : "Choose a day"}</span>
      </div>
      <div className="fd-bkn-grid" role="grid" aria-label={`${monthName} ${month.year}`} onKeyDown={gridKey}>
        <div role="row" className="fd-bkn-wk">{WD.map((w) => <span key={w} role="columnheader">{w}</span>)}</div>
        {Array.from({ length: Math.ceil((lead + days) / 7) }, (_, r) => (
          <div role="row" key={r} className="fd-bkn-wk">
            {Array.from({ length: 7 }, (_, c) => {
              const d = r * 7 + c - lead + 1;
              if (d < 1 || d > days) return <span key={c} role="gridcell" />;
              const sold = soldOut.includes(d);
              const isEnd = d === from || d === to;
              const inRange = to !== null && d > from && d < to;
              return (
                <span key={c} role="gridcell">
                  <button
                    type="button"
                    data-day={d}
                    tabIndex={d === focusDay ? 0 : -1}
                    className="fd-bkn-day"
                    data-end={isEnd ? "" : undefined}
                    data-in={inRange ? "" : undefined}
                    data-start={d === from ? "" : undefined}
                    data-stop={d === to ? "" : undefined}
                    aria-pressed={isEnd || inRange}
                    aria-disabled={sold || undefined}
                    aria-label={`${dayName(d)} ${d} ${monthName}, ${sold ? "fully booked" : `set menu ${currency}${rates(d)} per guest`}`}
                    onClick={() => pickDay(d)}
                  >
                    <b>{d}</b>
                    <small>{sold ? "full" : `${currency}${rates(d)}`}</small>
                  </button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <p className="fd-bkn-calnote">Set-menu price per guest. Lunch and dinner service.</p>
    </div>
  );
  const stepper = (label: string, sub: string, v: number, set: (n: number) => void, min: number, max: number) => (
    <div className="fd-bkn-step">
      <span><b>{label}</b><small>{sub}</small></span>
      <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={v <= min} onClick={() => set(v - 1)}>−</button>
      <output aria-live="polite" aria-label={label}>{v}</output>
      <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={v >= max} onClick={() => set(v + 1)}>+</button>
    </div>
  );
  const guests = (
    <div className="fd-bkn-guests">
      {stepper("Adults", "13 and over", adults, setAdults, 1, 4)}
      {stepper("Children", "12 and under", kids, setKids, 0, 3)}
      <p className="fd-bkn-calnote">Tables seat up to six. Call for larger groups.</p>
    </div>
  );

  // No transform while the menu is open: a transformed ancestor would trap the fixed sheet.
  const shift = menu ? null : hidden && !panel ? "-100%" : solid ? `-${annH}px` : null;

  return (
    <header
      ref={root}
      className={`fd-bkn${className ? " " + className : ""}`}
      data-solid={solid || menu ? "" : undefined}
      style={shift ? { transform: `translateY(${shift})` } : undefined}
    >
      {announcement ? (
        <div className="fd-bkn-annwrap" data-open={annOpen ? "" : undefined}>
          <div ref={ann} className="fd-bkn-ann" inert={!annOpen ? true : undefined}>
            <p>{announcement}</p>
            <button type="button" className="fd-bkn-annx" aria-label="Dismiss announcement" onClick={() => { setAnnOpen(false); brand.current?.focus(); }}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>
      ) : null}
      <div className="fd-bkn-bar">
        <nav className="fd-bkn-links" aria-label="Restaurant">
          {links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
        <a ref={brand} href="#top" className="fd-bkn-brand" aria-label={`${hotel}, ${place}`}>
          <span className="fd-bkn-word">{hotel}</span>
          <span className="fd-bkn-place">{place}</span>
        </a>
        <div className="fd-bkn-right">
          <div className="fd-bkn-pill">
            <button ref={datesBtn} type="button" className="fd-bkn-seg" aria-expanded={panel === "dates"} aria-controls={`${uid}-pop`} onClick={() => setPanel((p) => (p === "dates" ? null : "dates"))}>
              <small>Dates</small><b>{dateLabel}</b>
            </button>
            <span className="fd-bkn-dot" aria-hidden="true" />
            <button ref={guestsBtn} type="button" className="fd-bkn-seg" aria-expanded={panel === "guests"} aria-controls={`${uid}-pop`} onClick={() => setPanel((p) => (p === "guests" ? null : "guests"))}>
              <small>Guests</small><b>{guestLabel}</b>
            </button>
            <button type="button" className="fd-bkn-reserve" onClick={reserve}>
              <span>{sent ? "Request sent" : "Reserve"}</span>
            </button>
          </div>
          <button type="button" className="fd-bkn-mreserve" onClick={() => { setMenu(true); }}>Reserve</button>
          <button ref={burger} type="button" className="fd-bkn-burger" aria-label="Menu" aria-expanded={menu} aria-controls={`${uid}-sheet`} onClick={() => setMenu((m) => !m)}>
            <span /><span />
          </button>
          {panel && (
            <div ref={pop} id={`${uid}-pop`} className="fd-bkn-pop" role="dialog" aria-label={panel === "dates" ? "Choose dates" : "Guests"} data-kind={panel}>
              {panel === "dates" ? calendar : guests}
              <div className="fd-bkn-popfoot">
                <button type="button" className="fd-bkn-text" onClick={() => (panel === "dates" ? setRange([from, null]) : (setAdults(2), setKids(0)))}>Clear</button>
                <button type="button" className="fd-bkn-reserve fd-bkn-reserve-lg" onClick={() => (panel === "dates" && to ? setPanel("guests") : reserve())}>
                  {panel === "dates" ? (to ? "Next: guests" : "Pick a day") : `Reserve · ${currency}${total.toLocaleString("en-GB")}`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {sent && <p className="fd-bkn-toast" role="status">Request sent for {dateLabel}, {guestLabel}. The booking desk will reply within the hour.</p>}

      <div ref={sheet} id={`${uid}-sheet`} className="fd-bkn-sheet" role="dialog" aria-modal="true" aria-label="Menu" hidden={!menu} style={{ top: annH + 64 }}>
        <nav aria-label="Restaurant">
          {links.map((l, i) => <a key={l.href} href={l.href} style={{ animationDelay: `${i * 50}ms` }} onClick={() => setMenu(false)}>{l.label}</a>)}
        </nav>
        <div className="fd-bkn-mbook">
          <p className="fd-bkn-mh">Book a table</p>
          {calendar}
          {guests}
          <button type="button" className="fd-bkn-reserve fd-bkn-reserve-lg fd-bkn-mfull" disabled={!to} onClick={() => { if (to) { reserve(); setMenu(false); } }}>
            {to ? `Reserve ${dateLabel} · ${currency}${total.toLocaleString("en-GB")}` : "Pick a day"}
          </button>
        </div>
      </div>
    </header>
  );
}
