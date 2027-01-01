"use client";

import { useEffect, useRef } from "react";

import "./tokens.css";
import "./weather-icon.css";
import "./weather-icon.js";

export type WeatherCondition = "sun" | "partly" | "cloud" | "rain" | "moon";

type WeatherIconRuntime = {
  setup: (svg: SVGSVGElement) => void;
  destroy: (svg: SVGSVGElement) => void;
};

const labels: Record<WeatherCondition, string> = {
  sun: "Sunny",
  partly: "Partly cloudy",
  cloud: "Cloudy",
  rain: "Rain",
  moon: "Clear night",
};

function runtime(): WeatherIconRuntime {
  return (window as unknown as { WeatherIcon: WeatherIconRuntime }).WeatherIcon;
}

export function WeatherIcon({ condition, className }: { condition: WeatherCondition; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return undefined;
    runtime().setup(svg);
    return () => runtime().destroy(svg);
  }, []);

  return (
    <svg
      ref={ref}
      className={className ? `wx-icon ${className}` : "wx-icon"}
      viewBox="0 0 96 96"
      data-condition={condition}
      role="img"
      aria-label={labels[condition]}
    />
  );
}

export default WeatherIcon;
