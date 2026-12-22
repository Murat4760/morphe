"use client";

import { driver, type Driver } from "driver.js";
import "driver.js/dist/driver.css";
import { useEffect, useRef } from "react";
import { Stage, useReducedMotion } from "@/components/demos/demo-kit";

const boxes = [
  ["tour-a", "Box A", "This is the first box. Press Next to continue."],
  ["tour-b", "Box B", "The tour moves to the second box."],
  ["tour-c", "Box C", "Last step. Press Done to close the tour."],
];

export default function DriverTourDemo() {
  const reduced = useReducedMotion();
  const tour = useRef<Driver | null>(null);

  useEffect(() => () => tour.current?.destroy(), []);

  const start = () => {
    tour.current?.destroy();
    tour.current = driver({
      animate: !reduced,
      smoothScroll: !reduced,
      showProgress: true,
      steps: boxes.map(([id, title, description]) => ({ element: `#${id}`, popover: { title, description } })),
    });
    tour.current.drive();
  };

  return (
    <Stage
      controls={
        <button type="button" className="btn btn-ghost" onClick={start}>
          Start tour
        </button>
      }
    >
      <div className="grid w-full max-w-md gap-4 sm:grid-cols-3">
        {boxes.map(([id, title]) => (
          <div key={id} id={id} className="flex h-24 items-center justify-center rounded-card border-2 border-ink bg-white text-t16 font-semibold">
            {title}
          </div>
        ))}
      </div>
    </Stage>
  );
}
