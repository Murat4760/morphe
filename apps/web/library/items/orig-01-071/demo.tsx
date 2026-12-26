"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import ReviewsByOccasion, { type ReviewOccasion } from "./component";

const occasions: ReviewOccasion[] = [
  {
    id: "family",
    label: "Family lunch",
    reviews: [
      { text: "High chairs were ready before we sat.", score: 4.6 },
      { text: "Sharing plates came in a sensible order.", score: 4.5 },
      { text: "The lunch pacing worked with small children.", score: 4.4 },
      { text: "Staff warmed the milk without a fuss.", score: 4.5 },
    ],
  },
  {
    id: "date",
    label: "Date",
    reviews: [
      { text: "The room felt quiet without being stiff.", score: 4.8 },
      { text: "Dessert was paced well for a long table.", score: 4.7 },
      { text: "Candles and low music suited the evening.", score: 4.6 },
    ],
  },
  {
    id: "work",
    label: "Work dinner",
    reviews: [
      { text: "The set menu kept the table moving.", score: 4.4 },
      { text: "Service handled the bill quietly.", score: 4.3 },
    ],
  },
  {
    id: "alone",
    label: "On my own",
    reviews: [
      { text: "The counter seat never felt second best.", score: 4.5 },
      { text: "A half portion was enough for lunch.", score: 4.2 },
      { text: "One course still arrived with care.", score: 4.3 },
    ],
  },
];

function useReducedMotionPreference() {
  const subscribe = useCallback((notify: () => void) => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", notify);
    return () => media.removeEventListener("change", notify);
  }, []);

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export default function Demo() {
  const [selected, setSelected] = useState("family");
  const [insidePreview, setInsidePreview] = useState(false);
  const touched = useRef(false);
  const reduced = useReducedMotionPreference();
  const canSelfRun = !reduced || insidePreview;

  const attachRoot = useCallback((node: HTMLDivElement | null) => {
    setInsidePreview(Boolean(node?.closest("[data-preview-item]")));
  }, []);

  useEffect(() => {
    if (!canSelfRun) return undefined;
    const timer = window.setTimeout(() => {
      if (!touched.current) setSelected("date");
    }, 720);
    return () => window.clearTimeout(timer);
  }, [canSelfRun]);

  return (
    <div ref={attachRoot} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "20%" }}>
      <ReviewsByOccasion
        occasions={occasions}
        value={selected}
        onValueChange={(id) => {
          touched.current = true;
          setSelected(id);
        }}
      />
    </div>
  );
}
