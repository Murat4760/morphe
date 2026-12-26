"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import GroupPreOrderGrid, { type PreOrderCourse, type PreOrderGuest, type PreOrderSelections } from "./component";

const guests: PreOrderGuest[] = [
  { id: "g1", name: "Guest 1" },
  { id: "g2", name: "Guest 2" },
  { id: "g3", name: "Guest 3" },
];

const courses: PreOrderCourse[] = [
  { id: "starter", label: "Starter", options: ["Soup", "Salad", "Bread"] },
  { id: "main", label: "Main", options: ["Chicken", "Fish", "Beans"] },
  { id: "sweet", label: "Sweet", options: ["Cake", "Fruit", "Rice"] },
];

const initialSelections: PreOrderSelections = {
  g1: { main: "Chicken" },
  g2: { starter: "Salad", main: "Fish", sweet: "Fruit" },
  g3: { starter: "Soup", sweet: "Cake" },
};

function usePreviewMotion(rootRef: React.RefObject<HTMLDivElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const motionAllowed = usePreviewMotion(rootRef);
  const [selections, setSelections] = useState<PreOrderSelections>(initialSelections);

  const choose = useCallback((guestId: string, courseId: string, dish: string) => {
    setSelections((current) => ({
      ...current,
      [guestId]: { ...current[guestId], [courseId]: dish || undefined },
    }));
  }, []);

  useEffect(() => {
    if (!motionAllowed) return undefined;
    const timers = [
      window.setTimeout(() => choose("g1", "starter", "Soup"), 430),
      window.setTimeout(() => choose("g1", "sweet", "Cake"), 1050),
      window.setTimeout(() => choose("g3", "main", "Fish"), 1820),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [choose, motionAllowed]);

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden p-[1.5%] pb-[56px]">
      <GroupPreOrderGrid guests={guests} courses={courses} value={selections} onChange={choose} />
    </div>
  );
}
