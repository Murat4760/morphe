"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import PerGuestDietaryRows, { useDietaryGuests } from "./component";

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
  const dietary = useDietaryGuests(2, 4);
  const { toggleDiet, setNote } = dietary;
  const reduced = useReducedMotionPreference();
  const [insidePreview, setInsidePreview] = useState(false);
  const active = !reduced || insidePreview;

  const attachRoot = useCallback((node: HTMLDivElement | null) => {
    setInsidePreview(Boolean(node?.closest("[data-preview-item]")));
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const timers = [
      window.setTimeout(() => toggleDiet(0, "vegetarian"), 420),
      window.setTimeout(() => toggleDiet(1, "noNuts"), 820),
      window.setTimeout(() => setNote(1, "Nut allergy"), 1180),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [active, toggleDiet, setNote]);

  return (
    <div ref={attachRoot} className="h-full w-full overflow-hidden">
      <PerGuestDietaryRows
        partySize={dietary.partySize}
        guests={dietary.guests}
        onPartySizeChange={dietary.changePartySize}
        onToggleDiet={dietary.toggleDiet}
        onNoteChange={dietary.setNote}
        maxGuests={4}
        title="Dinner dietary needs"
      />
    </div>
  );
}
