"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import StepFreeRouteLine, { type AccessRoute } from "./component";

const frontRoute: AccessRoute = {
  id: "front",
  label: "Front route",
  summary: "Front route has steps",
  stops: [
    { id: "kerb", label: "Kerb", detail: "2 steps, 18 cm rise" },
    { id: "door", label: "Door", detail: "78 cm clear width" },
    { id: "hall", label: "Hall", detail: "1 step, 9 cm rise" },
    { id: "room", label: "Room", detail: "level floor" },
    { id: "toilet", label: "Toilet", detail: "2 steps down" },
  ],
};

const stepFreeRoute: AccessRoute = {
  id: "side",
  label: "Step-free side route",
  summary: "Side gate, ramp and lift · 020 7946 0018",
  stops: [
    { id: "kerb", label: "Kerb", detail: "dropped, level paving" },
    { id: "door", label: "Door", detail: "86 cm clear width" },
    { id: "ramp", label: "Ramp", detail: "1:12 slope, 120 cm wide" },
    { id: "lift", label: "Lift", detail: "90 cm door, level entry" },
    { id: "toilet", label: "Toilet", detail: "level, 82 cm door" },
  ],
};

function usePreviewReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);
  const reduced = usePreviewReducedMotion(rootRef);
  const [stepFree, setStepFree] = useState(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!interacted.current) setStepFree(true);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <StepFreeRouteLine
        frontRoute={frontRoute}
        stepFreeRoute={stepFreeRoute}
        stepFree={stepFree}
        onStepFreeChange={(next) => {
          interacted.current = true;
          setStepFree(next);
        }}
      />
    </div>
  );
}
