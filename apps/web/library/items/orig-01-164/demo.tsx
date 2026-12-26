"use client";

import { useEffect, useRef, useState } from "react";
import BottleLabelTurn, { type BottleLabelSide, type BottleLabelText } from "./component";

const frontLabel: BottleLabelText = {
  title: "Garden cordial",
  lines: ["Pear and verbena", "500 ml"],
  footer: "Serve cold",
};

const backLabel: BottleLabelText = {
  title: "To serve",
  lines: ["One part cordial", "Four parts water"],
  footer: "Add ice, keep cool",
};

export default function Demo() {
  const interacted = useRef(false);
  const [side, setSide] = useState<BottleLabelSide>("front");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let timer = 0;
    const step = (next: BottleLabelSide, delay: number) => {
      timer = window.setTimeout(() => {
        if (interacted.current) return;
        setSide(next);
        step(next === "back" ? "front" : "back", 2300);
      }, delay);
    };
    step("back", 800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <BottleLabelTurn
        frontLabel={frontLabel}
        backLabel={backLabel}
        side={side}
        onSideChange={(next) => {
          interacted.current = true;
          setSide(next);
        }}
        turnDuration={1500}
      />
    </div>
  );
}
