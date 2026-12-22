"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import MentionedDishesTally, { type DishMention } from "./component";

const entries: DishMention[] = [
  {
    id: "bean-soup",
    dish: "bean soup",
    count: 4,
    quotes: [
      "Bean soup was bright and peppery.",
      "The bean soup tasted slow-cooked.",
      "Good oil finished the bean soup.",
      "Bean soup stayed hot to the last spoon.",
    ],
  },
  {
    id: "lamb-kebab",
    dish: "lamb kebab",
    count: 3,
    quotes: [
      "The lamb kebab had a clean char.",
      "Lamb kebab arrived juicy and hot.",
      "A peppery lamb kebab worth ordering again.",
    ],
  },
  {
    id: "baklava",
    dish: "baklava",
    count: 2,
    quotes: [
      "Baklava was crisp, not heavy.",
      "The baklava needed no extra syrup.",
    ],
  },
];

function useReducedMotionPreference() {
  const subscribe = useCallback((onChange: () => void) => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export default function Demo() {
  const [selected, setSelected] = useState("bean-soup");
  const [insidePreview, setInsidePreview] = useState(false);
  const reduced = useReducedMotionPreference();
  const active = !reduced || insidePreview;

  const attachRoot = useCallback((node: HTMLDivElement | null) => {
    setInsidePreview(Boolean(node?.closest("[data-preview-item]")));
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const timer = window.setTimeout(() => setSelected("lamb-kebab"), 760);
    return () => window.clearTimeout(timer);
  }, [active]);

  return (
    <div ref={attachRoot} className="h-full w-full overflow-hidden">
      <MentionedDishesTally entries={entries} value={selected} onValueChange={setSelected} />
    </div>
  );
}
