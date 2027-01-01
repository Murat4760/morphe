"use client";

import { useEffect, useRef, useState } from "react";
import PlaceSettingGuide, { type PlacePieceId, type PlaceSettingCourse, type PlaceSettingPiece } from "./component";

const pieces: PlaceSettingPiece[] = [
  { id: "saladFork", label: "Starter fork", detail: "outside left", courses: ["starter"] },
  { id: "sidePlate", label: "Side plate", detail: "for bread", courses: ["starter"] },
  { id: "dinnerFork", label: "Dinner fork", detail: "left of the plate", courses: ["main"] },
  { id: "dinnerPlate", label: "Dinner plate", detail: "centre", courses: ["main"] },
  { id: "dinnerKnife", label: "Dinner knife", detail: "blade facing in", courses: ["main"] },
  { id: "soupSpoon", label: "Soup spoon", detail: "outside right", courses: ["starter"] },
  { id: "dessertFork", label: "Dessert fork", detail: "above the plate", courses: ["dessert"] },
  { id: "dessertSpoon", label: "Dessert spoon", detail: "above the plate", courses: ["dessert"] },
  { id: "waterGlass", label: "Water glass", detail: "above the knife", courses: ["starter", "main", "dessert"] },
  { id: "wineGlass", label: "Wine glass", detail: "right of the water", courses: ["main", "dessert"] },
];

const courses: PlaceSettingCourse[] = [
  { id: "starter", label: "Starter" },
  { id: "main", label: "Main" },
  { id: "dessert", label: "Dessert" },
];

function usePreviewMotion() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return { rootRef, allowed };
}

export default function Demo() {
  const { rootRef, allowed } = usePreviewMotion();
  const interacted = useRef(false);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const [pieceId, setPieceId] = useState<PlacePieceId>("saladFork");
  const [courseId, setCourseId] = useState("starter");

  useEffect(() => {
    if (allowed !== true) return undefined;
    timersRef.current = [
      setTimeout(() => {
        if (!interacted.current) setPieceId("dinnerFork");
      }, 430),
      setTimeout(() => {
        if (!interacted.current) setCourseId("main");
      }, 900),
    ];
    return () => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
      timersRef.current = [];
    };
  }, [allowed]);

  const stopAutomaticDemo = () => {
    interacted.current = true;
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current = [];
  };

  return (
    <div
      ref={rootRef}
      className="h-full w-full"
      style={{ boxSizing: "border-box", paddingBottom: "max(58px, 21%)" }}
      onKeyDownCapture={stopAutomaticDemo}
      onPointerDownCapture={stopAutomaticDemo}
    >
      <PlaceSettingGuide
        pieces={pieces}
        courses={courses}
        activePieceId={pieceId}
        courseId={courseId}
        title="Formal place setting"
        onPieceChange={(id) => {
          interacted.current = true;
          setPieceId(id);
        }}
        onCourseChange={(id) => {
          interacted.current = true;
          setCourseId(id);
        }}
      />
    </div>
  );
}
