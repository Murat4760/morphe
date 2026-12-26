"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import GearWorldClock, { type GearWorldClockElement } from "./component";

const stageWidth = 520;
const stageHeight = 390;
const start = 14 * 60;
const cities = [
  { name: "London", offset: -180 },
  { name: "Istanbul", offset: 0 },
];

type CityTime = { name: string; minutes: number };
type ClockWindow = Window & { GearWorldClock?: { format?: (minutes: number) => string } };

function fallbackFormat(minutes: number) {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [clock, setClock] = useState<GearWorldClockElement | null>(null);
  const [times, setTimes] = useState<CityTime[]>(() => cities.map((city) => ({ name: city.name, minutes: (start + city.offset + 1440) % 1440 })));
  const onReady = useCallback((box: GearWorldClockElement) => setClock(box), []);

  useEffect(() => {
    const root = rootRef.current;
    if (!clock || !root) return undefined;
    let stopped = false;
    const format = (minutes: number) => (window as ClockWindow).GearWorldClock?.format?.(minutes) ?? fallbackFormat(minutes);
    const render = (detail: CityTime[]) => setTimes(detail.map((city) => ({ name: city.name, minutes: city.minutes })));
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<{ cities?: CityTime[] }>).detail;
      if (detail?.cities) render(detail.cities);
    };
    clock.addEventListener("clockchange", onChange);

    const standaloneReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches && !root.closest("[data-preview-item]");
    const timer = standaloneReduced ? 0 : window.setTimeout(() => {
      if (stopped) return;
      const now = Number(clock.getAttribute("aria-valuenow") ?? start);
      clock.setTime?.(now + 180);
    }, 780);
    const stop = () => {
      stopped = true;
      window.clearTimeout(timer);
    };
    root.addEventListener("pointerdown", stop, true);
    root.addEventListener("keydown", stop, true);
    return () => {
      stop();
      clock.removeEventListener("clockchange", onChange);
      root.removeEventListener("pointerdown", stop, true);
      root.removeEventListener("keydown", stop, true);
      clock.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    };
  }, [clock]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          .gear-demo { box-sizing: border-box; height: 100%; padding: 8px 14px 0; background: var(--color-paper); color: var(--color-ink); }
          .gear-demo * { box-sizing: border-box; }
          .gear-demo-head { display: flex; align-items: baseline; justify-content: space-between; height: 22px; }
          .gear-demo-head h2 { margin: 0; font: 750 18px/1.1 var(--font-sans); letter-spacing: -0.01em; }
          .gear-demo-head p { margin: 0; font: 600 10px/1 var(--font-mono); color: var(--color-steel); }
          .gear-demo .gear-world-clock { width: 430px; margin: 0 auto; padding: 0; --gw-brass: #b8913f; --gw-rim: #8c6d2c; --gw-idler: #939aa1; --gw-axle: #343940; --gw-day: #fffdf8; --gw-night: #25334a; --gw-ink: #1d222b; --gw-pin: #b4532f; --gw-focus: #14181a; --ease-out: cubic-bezier(.2, .7, .2, 1); }
          .gear-demo .gear-world-clock svg { max-height: 158px; }
          .gear-times { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: -2px; }
          .gear-times div { display: flex; align-items: baseline; justify-content: center; gap: 8px; min-width: 0; padding: 6px 4px; border: 1px solid var(--color-rail); border-radius: 8px; background: var(--color-white); }
          .gear-times strong { font: 700 13px/1 var(--font-sans); }
          .gear-times span { font: 750 20px/1 var(--font-sans); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
          .gear-note { margin: 7px 0 0; text-align: center; font: 600 11px/1.25 var(--font-sans); color: var(--color-steel); }
        `}</style>
        <div className="gear-demo">
          <header className="gear-demo-head">
            <h2>Booking desk time</h2>
            <p>Minutes from home city</p>
          </header>
          <GearWorldClock cities={cities} start={start} step={15} ariaLabel="Booking time in Istanbul" onReady={onReady} />
          <div className="gear-times" aria-live="polite">
            {times.map((city) => (
              <div key={city.name}>
                <strong>{city.name}</strong>
                <span>{fallbackFormat(city.minutes)}</span>
              </div>
            ))}
          </div>
          <p className="gear-note">Phone bookings 10:00–22:00 Istanbul time · 000 000 0000</p>
        </div>
      </Stage>
    </div>
  );
}
