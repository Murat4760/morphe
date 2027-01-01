"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";

import { calculateSunTimes, type SunPosition } from "./solar";
import "./terrace-sun-times.css";

export type TerraceSunTimesProps = {
  latitude: number;
  longitude: number;
  date: string;
  utcOffsetMinutes: number;
  facingDegrees: number;
  facingArcDegrees?: number;
  showMinutes?: number;
  title?: string;
  className?: string;
};

type Point = { x: number; y: number };

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const compass = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function formatMinutes(minutes: number) {
  const rounded = Math.round(minutes);
  return timeFormatter.format(new Date(Date.UTC(2000, 0, 1, 0, rounded)));
}

function formatCoordinate(value: number, positive: string, negative: string) {
  return `${Math.abs(value).toFixed(2)}° ${value >= 0 ? positive : negative}`;
}

function forwardDelta(start: number, value: number) {
  return (value - start + 360) % 360;
}

function pointsAttribute(points: Point[]) {
  return points.map((point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(" ");
}

export default function TerraceSunTimes({
  latitude,
  longitude,
  date,
  utcOffsetMinutes,
  facingDegrees,
  facingArcDegrees = 120,
  showMinutes,
  title = "Terrace sun",
  className = "",
}: TerraceSunTimesProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [travel, setTravel] = useState(0);
  const calculation = useMemo(
    () => calculateSunTimes({ latitude, longitude, date, utcOffsetMinutes, facingDegrees, facingArcDegrees }),
    [latitude, longitude, date, utcOffsetMinutes, facingDegrees, facingArcDegrees],
  );

  useEffect(() => {
    if (reduced === null || !calculation || calculation.polar !== "none") return undefined;
    if (reduced) {
      setTravel(1);
      return undefined;
    }
    setTravel(0);
    let frame = 0;
    const duration = 2300;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - start) / duration);
      setTravel(1 - Math.pow(1 - elapsed, 3));
      if (elapsed < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, calculation]);

  const geometry = useMemo(() => {
    if (!calculation || calculation.positions.length < 2) return null;
    const positions = calculation.positions;
    const startAzimuth = positions[0].azimuth;
    const endAzimuth = positions[positions.length - 1].azimuth;
    const azimuthRange = Math.max(1, forwardDelta(startAzimuth, endAzimuth));
    const project = (position: SunPosition): Point => {
      const across = forwardDelta(startAzimuth, position.azimuth) / azimuthRange;
      const height = Math.max(0, position.elevation) / calculation.maxElevation;
      return {
        x: 4 + across * 92,
        y: 24 - height * 20,
      };
    };
    const sampled = positions.filter((_, index) => index % 4 === 0 || index === positions.length - 1);
    const path = sampled.map((position) => project(position));
    const sunny = calculation.sunnyIntervals.map((interval) => {
      const points = positions
        .filter((position) => position.time >= interval.start - 1 && position.time <= interval.end + 1)
        .map((position) => project(position));
      return points.length > 1 ? pointsAttribute(points) : "";
    }).filter(Boolean);
    return { path: pointsAttribute(path), sunny, project, positions };
  }, [calculation]);

  if (!calculation) {
    return (
      <section ref={rootRef} className={`tst ${className}`.trim()}>
        <div className="tst-card tst-card--message">
          <p>Sun times are unavailable for this date.</p>
        </div>
      </section>
    );
  }

  if (calculation.polar !== "none" || !geometry) {
    return (
      <section ref={rootRef} className={`tst ${className}`.trim()} aria-label={title}>
        <div className="tst-card tst-card--message">
          <p className="tst-title">{title}</p>
          <p>{calculation.polar === "day" ? "The sun does not set on this date." : "The sun does not rise on this date."}</p>
          <p className="tst-note">Weather is not considered.</p>
        </div>
      </section>
    );
  }

  const target = Math.min(calculation.sunset, Math.max(calculation.sunrise, showMinutes ?? calculation.solarNoon));
  const effectiveTravel = reduced === false ? travel : 1;
  const markerTime = calculation.sunrise + (target - calculation.sunrise) * effectiveTravel;
  const nearest = geometry.positions.reduce((closest, position) => (
    Math.abs(position.time - markerTime) < Math.abs(closest.time - markerTime) ? position : closest
  ), geometry.positions[0]);
  const marker = geometry.project(nearest);
  const sunnyText = calculation.sunnyIntervals.length
    ? calculation.sunnyIntervals.map((interval) => `${formatMinutes(interval.start)}-${formatMinutes(interval.end)}`).join(", ")
    : "No direct sun";
  const facing = compass[Math.round((((facingDegrees % 360) + 360) % 360) / 45) % 8];
  const dateLabel = dateFormatter.format(new Date(`${date}T12:00:00Z`));

  return (
    <section ref={rootRef} className={`tst ${className}`.trim()} aria-label={title}>
      <div className="tst-card">
        <div className="tst-heading">
          <div>
            <p className="tst-kicker">{title}</p>
            <h2>{dateLabel}</h2>
          </div>
          <p>
            {formatCoordinate(latitude, "N", "S")}, {formatCoordinate(longitude, "E", "W")}<br />
            faces {facing}
          </p>
        </div>

        <svg
          className="tst-arc"
          viewBox="0 0 100 28"
          role="img"
          aria-label={`Sun arc. Direct terrace sun ${sunnyText}.`}
          preserveAspectRatio="xMidYMid meet"
        >
          <line className="tst-horizon" x1="3" y1="24" x2="97" y2="24" />
          <line className="tst-horizonTick" x1="5" y1="22.8" x2="5" y2="25.2" />
          <line className="tst-horizonTick" x1="95" y1="22.8" x2="95" y2="25.2" />
          <polyline className="tst-path" points={geometry.path} />
          {geometry.sunny.map((points) => (
            <polyline key={points} className="tst-sunny" points={points} />
          ))}
          <circle className="tst-sunHalo" cx={marker.x} cy={marker.y} r="3" />
          <circle className="tst-sun" cx={marker.x} cy={marker.y} r="1.75" />
        </svg>

        <div className="tst-facts">
          <div>
            <span>Sunrise</span>
            <strong>{formatMinutes(calculation.sunrise)}</strong>
          </div>
          <div className="tst-factMain">
            <span>Terrace sun</span>
            <strong>{sunnyText}</strong>
          </div>
          <div>
            <span>Sunset</span>
            <strong>{formatMinutes(calculation.sunset)}</strong>
          </div>
        </div>
        <p className="tst-note">Weather is not considered.</p>
      </div>
    </section>
  );
}
