"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import WeatherIcon, { type WeatherCondition } from "./component";

type Hour = { time: string; condition: WeatherCondition; label: string; temp: string; rain: string; wind: string };

const sampleHours: Hour[] = [
  { time: "16:00", condition: "sun", label: "Sunny", temp: "21°", rain: "0%", wind: "6 km/h W" },
  { time: "17:00", condition: "partly", label: "Partly cloudy", temp: "20°", rain: "5%", wind: "7 km/h W" },
  { time: "18:00", condition: "rain", label: "Light rain", temp: "19°", rain: "45%", wind: "9 km/h NW" },
  { time: "19:00", condition: "moon", label: "Clear night", temp: "17°", rain: "0%", wind: "4 km/h N" },
];

function useReduced(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);
  return reduced;
}

function TerraceWeather({ hours }: { hours: Hour[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReduced(rootRef);
  const [selected, setSelected] = useState(0);
  const [userChose, setUserChose] = useState(false);
  const current = hours[selected];

  useEffect(() => {
    if (reduced !== false || userChose) return undefined;
    const timers = hours.slice(1).map((_, index) => window.setTimeout(() => setSelected(index + 1), 1000 * (index + 1)));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced, userChose, hours]);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink" style={{ boxSizing: "border-box", paddingBottom: "56px" }}>
      <section className="shelf box-border flex h-full w-full flex-col overflow-hidden p-[2cqw]" aria-labelledby="terrace-weather-title">
        <div className="flex items-baseline justify-between gap-[2cqw]">
          <h2 id="terrace-weather-title" className="text-[4cqw] font-semibold leading-none">Terrace weather</h2>
          <p className="font-mono text-[3cqw] font-semibold uppercase tracking-[0.04em] text-steel">sample</p>
        </div>
        <div className="mt-[1cqw] flex min-h-0 flex-1 items-center gap-[2cqw]">
          <WeatherIcon condition={current.condition} className="wx-on-paper size-[16cqw] shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[3.2cqw] font-semibold leading-none text-steel">{current.time}</p>
            <p className="mt-[0.5cqw] text-[8cqw] font-semibold leading-none">{current.temp}</p>
            <p className="mt-[0.7cqw] truncate text-[3.8cqw] leading-tight">{current.label}</p>
          </div>
          <dl className="grid shrink-0 grid-cols-1 gap-[0.8cqw] text-right">
            <div><dt className="text-[2.8cqw] leading-none text-steel">Rain</dt><dd className="font-mono text-[3.2cqw] font-semibold leading-tight">{current.rain}</dd></div>
            <div><dt className="text-[2.8cqw] leading-none text-steel">Wind</dt><dd className="font-mono text-[3.2cqw] font-semibold leading-tight whitespace-nowrap">{current.wind}</dd></div>
          </dl>
        </div>
        <div className="mt-[1.4cqw] grid grid-cols-4 overflow-hidden rounded-[1.5cqw] border border-rail bg-white">
          {hours.map((hour, index) => (
            <button key={hour.time} type="button" aria-pressed={selected === index} onClick={() => { setUserChose(true); setSelected(index); }} className={`flex min-h-[12.5cqw] touch-manipulation flex-col items-center justify-center px-[0.5cqw] py-[1cqw] transition-colors duration-150 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink ${selected === index ? "bg-ink text-paper" : "text-ink"} ${index > 0 ? "border-l border-rail" : ""}`}>
              <span className="font-mono text-[3cqw] font-semibold leading-none">{hour.time}</span>
              <span className="mt-[0.7cqw] text-[3.4cqw] font-semibold leading-none">{hour.temp}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function Demo() {
  return <TerraceWeather hours={sampleHours} />;
}
