"use client";

import { useEffect, useRef, useState } from "react";
import CakeTierBuilder, { type CakeConfiguration } from "./component";

const sizes = [
  { id: "petite", label: "Petite", diameterCm: 12, servings: 6, price: 28 },
  { id: "small", label: "Small", diameterCm: 15, servings: 10, price: 34 },
  { id: "medium", label: "Medium", diameterCm: 18, servings: 16, price: 42 },
  { id: "large", label: "Large", diameterCm: 21, servings: 24, price: 52 },
];

const icings = [
  { id: "vanilla", label: "Vanilla", color: "#ffffff" },
  { id: "lemon", label: "Lemon", color: "#f2c200" },
  { id: "almond", label: "Almond", color: "#eef0ec" },
  { id: "cocoa", label: "Cocoa", color: "#5c666b" },
];

const toppers = [
  { id: "none", label: "No topper" },
  { id: "candle", label: "Candle" },
  { id: "ribbon", label: "Ribbon" },
  { id: "pearls", label: "Pearls" },
] as const;

const firstChoice: CakeConfiguration = {
  tierCount: 2,
  tierSizeIds: ["medium", "small"],
  icingId: "vanilla",
  topperId: "none",
};

const shownChoice: CakeConfiguration = {
  tierCount: 3,
  tierSizeIds: ["large", "medium", "small"],
  icingId: "lemon",
  topperId: "candle",
};

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const interactedRef = useRef(false);
  const [configuration, setConfiguration] = useState<CakeConfiguration>(firstChoice);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timeout = window.setTimeout(() => {
      const preview = Boolean(rootRef.current?.closest("[data-preview-item]"));
      if (!interactedRef.current && (!query.matches || preview)) setConfiguration(shownChoice);
    }, 900);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2%] text-ink"
      style={{ boxSizing: "border-box", paddingBottom: "18%" }}
    >
      <div className="h-full w-[94cqw] min-h-0">
        <CakeTierBuilder
          sizes={sizes}
          icings={icings}
          toppers={[...toppers]}
          value={configuration}
          onValueChange={(next) => {
            interactedRef.current = true;
            setConfiguration(next);
          }}
          allergens="Contains milk, egg, wheat"
          phone="016 329 6001"
        />
      </div>
    </div>
  );
}
