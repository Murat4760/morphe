"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bathtub,
  Concierge,
  Hotel,
  HotelBed,
  HotelKey,
  Luggage,
  Parking,
  Pool,
  RoomService,
  Spa,
} from "./component";

type IconComponent = typeof Hotel;

const services: Array<[string, IconComponent]> = [
  ["Rooms", Hotel],
  ["Bed", HotelBed],
  ["Key", HotelKey],
  ["Concierge", Concierge],
  ["Room service", RoomService],
  ["Luggage", Luggage],
  ["Bath", Bathtub],
  ["Parking", Parking],
  ["Pool", Pool],
  ["Spa", Spa],
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const animated = still === false;

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper p-[2.5%] pb-14 text-ink">
      <section className="shelf flex h-full min-h-0 flex-col overflow-hidden rounded-[2cqw] p-[3cqw]" aria-label="Hotel services">
        <div className="mb-[2cqw] flex items-end justify-between gap-[2cqw] border-b border-rail pb-[1.8cqw]">
          <h2 className="display text-[5.4cqw] leading-none">Rooms upstairs</h2>
          <p className="shrink-0 text-[3.15cqw] font-semibold leading-none text-steel">Desk 7:00-22:00</p>
        </div>
        <ul className="grid min-h-0 flex-1 grid-cols-2 content-around gap-y-[0.8cqw]">
          {services.map(([label, Icon]) => (
            <li key={label} className="flex min-w-0 items-center gap-[1.6cqw] leading-none">
              <span className="flex h-[7cqw] w-[7cqw] shrink-0 items-center justify-center rounded-[1.4cqw] border border-rail bg-paper">
                <Icon animated={animated} lively="draw" trigger="loop" size="5cqw" className="block" />
              </span>
              <span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-[3.8cqw] font-semibold">{label}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
