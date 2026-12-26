"use client";

import { useEffect, useRef } from "react";
import "./gear-world-clock.css";

export type GearClockCity = {
  name: string;
  offset: number;
};

export type GearWorldClockElement = HTMLDivElement & {
  setTime?: (minutes: number) => void;
};

type GearClockWindow = Window & {
  GearWorldClock?: {
    format?: (minutes: number) => string;
    setup?: (box: HTMLDivElement) => void;
  };
};

export type GearWorldClockProps = {
  cities: GearClockCity[];
  start?: number;
  step?: number;
  module?: number;
  ariaLabel: string;
  className?: string;
  onReady?: (box: GearWorldClockElement) => void;
};

/** React mount for the upstream gear-world-clock SVG markup and browser engine. */
export default function GearWorldClock({
  cities,
  start = 840,
  step = 15,
  module = 7.5,
  ariaLabel,
  className,
  onReady,
}: GearWorldClockProps) {
  const boxRef = useRef<GearWorldClockElement>(null);
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    let active = true;

    import("./gear-world-clock.js")
      .then(() => {
        if (!active || !box.isConnected) return;
        (window as GearClockWindow).GearWorldClock?.setup?.(box);
        if (box.setTime) readyRef.current?.(box);
      })
      .catch(() => {});

    return () => {
      active = false;
      box.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    };
  }, []);

  const gears: Array<{ city?: GearClockCity; mesh?: number; dir?: number; key: string }> = [];
  cities.forEach((city, index) => {
    if (index > 0) {
      const mesh = gears.length - 1;
      gears.push({ mesh, dir: index % 2 ? 32 : -32, key: `idler-${index}` });
    }
    gears.push({ city, mesh: index ? gears.length - 1 : undefined, dir: index ? (index % 2 ? -32 : 32) : undefined, key: `city-${city.name}` });
  });

  return (
    <div
      ref={boxRef}
      className={`gear-world-clock${className ? ` ${className}` : ""}`}
      tabIndex={0}
      aria-label={ariaLabel}
      data-start={start}
      data-step={step}
    >
      <svg data-module={module} aria-hidden="true">
        {gears.map((gear) => (
          <g
            key={gear.key}
            className={`gw-gear${gear.city ? " gw-city" : ""}`}
            data-teeth={gear.city ? 24 : 12}
            data-mesh={gear.mesh}
            data-dir={gear.dir}
            data-offset={gear.city?.offset}
            data-city={gear.city?.name}
          />
        ))}
      </svg>
    </div>
  );
}
