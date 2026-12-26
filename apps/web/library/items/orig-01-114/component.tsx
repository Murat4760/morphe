"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import "./time-of-day-wash.css";

type TimeOfDayWashProps = {
  hour?: number;
  updateMs?: number;
  children?: ReactNode;
  className?: string;
};

type Rgb = [number, number, number];
type Palette = { top: Rgb; middle: Rgb; bottom: Rgb; glow: Rgb };

type PaletteKey = {
  hour: number;
  top: string;
  middle: string;
  bottom: string;
  glow: string;
};

const KEYS: PaletteKey[] = [
  { hour: 0, top: "#111927", middle: "#1c2638", bottom: "#303044", glow: "#7d8aa5" },
  { hour: 4, top: "#172033", middle: "#263047", bottom: "#3b374d", glow: "#8994ad" },
  { hour: 6, top: "#d7dce5", middle: "#f0dfc6", bottom: "#f6efe0", glow: "#e8a76f" },
  { hour: 8, top: "#dfeef3", middle: "#f2efe4", bottom: "#eef0ec", glow: "#f0c986" },
  { hour: 12, top: "#cfe6f1", middle: "#e8f0ed", bottom: "#f4f2e9", glow: "#f5d78e" },
  { hour: 16, top: "#d5e4e8", middle: "#eee4cf", bottom: "#e8d8bd", glow: "#e8a76f" },
  { hour: 18, top: "#84899f", middle: "#d9a979", bottom: "#f0c88f", glow: "#d88054" },
  { hour: 20, top: "#29324a", middle: "#4c4961", bottom: "#756071", glow: "#d89a6c" },
  { hour: 22, top: "#182135", middle: "#252b42", bottom: "#34324b", glow: "#7d8aa5" },
  { hour: 24, top: "#111927", middle: "#1c2638", bottom: "#303044", glow: "#7d8aa5" },
];

function usePreviewReducedMotion(rootRef: RefObject<HTMLElement | null>) {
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

function hexToRgb(hex: string): Rgb {
  const value = hex.replace("#", "");
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function mixRgb(a: Rgb, b: Rgb, amount: number): Rgb {
  return [
    Math.round(a[0] + (b[0] - a[0]) * amount),
    Math.round(a[1] + (b[1] - a[1]) * amount),
    Math.round(a[2] + (b[2] - a[2]) * amount),
  ];
}

function paletteForHour(hour: number): Palette {
  const wrapped = ((hour % 24) + 24) % 24;
  for (let index = 0; index < KEYS.length - 1; index += 1) {
    const from = KEYS[index];
    const to = KEYS[index + 1];
    if (wrapped < from.hour || wrapped > to.hour) continue;
    const amount = (wrapped - from.hour) / Math.max(0.001, to.hour - from.hour);
    return {
      top: mixRgb(hexToRgb(from.top), hexToRgb(to.top), amount),
      middle: mixRgb(hexToRgb(from.middle), hexToRgb(to.middle), amount),
      bottom: mixRgb(hexToRgb(from.bottom), hexToRgb(to.bottom), amount),
      glow: mixRgb(hexToRgb(from.glow), hexToRgb(to.glow), amount),
    };
  }
  const last = KEYS[KEYS.length - 1];
  return { top: hexToRgb(last.top), middle: hexToRgb(last.middle), bottom: hexToRgb(last.bottom), glow: hexToRgb(last.glow) };
}

function linearChannel(value: number) {
  const channel = value / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function luminance(rgb: Rgb) {
  return 0.2126 * linearChannel(rgb[0]) + 0.7152 * linearChannel(rgb[1]) + 0.0722 * linearChannel(rgb[2]);
}

function contrast(a: Rgb, b: Rgb) {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function rgbText(rgb: Rgb) {
  return `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`;
}

function currentHour() {
  const now = new Date();
  return now.getHours() + now.getMinutes() / 60;
}

export default function TimeOfDayWash({ hour, updateMs = 120_000, children, className = "" }: TimeOfDayWashProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = usePreviewReducedMotion(rootRef);
  const controlled = typeof hour === "number";
  const [clockHour, setClockHour] = useState<number | null>(null);

  useEffect(() => {
    if (controlled) return undefined;
    // Read the clock after mount so server and first client render match.
    const update = () => setClockHour(currentHour());
    const first = window.setTimeout(update, 0);
    const timer = reduced === false ? window.setInterval(update, Math.max(30_000, updateMs)) : 0;
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [controlled, reduced, updateMs]);

  const activeHour = controlled ? hour : (clockHour ?? 12);
  const palette = paletteForHour(activeHour);
  const ink: Rgb = [20, 24, 26];
  const paper: Rgb = [238, 240, 236];
  const lower = mixRgb(palette.middle, palette.bottom, 0.65);
  const darkText = contrast(lower, ink) >= contrast(lower, paper);
  const style = {
    "--tdw-top": rgbText(palette.top),
    "--tdw-middle": rgbText(palette.middle),
    "--tdw-bottom": rgbText(palette.bottom),
    "--tdw-glow": rgbText(palette.glow),
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={`tdw ${className}`.trim()}
      data-motion={reduced === false ? "full" : "reduced"}
      data-tone={darkText ? "dark" : "light"}
      style={style}
    >
      <div className="tdw-glow" aria-hidden="true" />
      {children ? <div className="tdw-copy">{children}</div> : null}
    </div>
  );
}
