"use client";

import { animate, stagger } from "animejs";
import { useEffect, useRef, useState } from "react";
import { PlayControl, Stage, useReducedMotion } from "@/components/demos/demo-kit";

const COLS = 7;
const ROWS = 7;

export default function AnimeGridDemo() {
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!run || reduced || !grid.current) return;
    const anim = animate(grid.current.querySelectorAll("[data-sq]"), {
      scale: [0, 1],
      opacity: [0, 1],
      duration: 600,
      ease: "outQuad",
      delay: stagger(45, { grid: [COLS, ROWS], from: "center" }),
    });
    return () => {
      anim.revert();
    };
  }, [run, reduced]);

  return (
    <Stage controls={<PlayControl reduced={reduced} label={run ? "Replay" : "Play"} onPress={() => setRun((n) => n + 1)} />}>
      <div ref={grid} className="grid w-full max-w-[280px] gap-2" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }} role="img" aria-label="A seven by seven grid of squares">
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <div key={i} data-sq className="aspect-square rounded-[4px] bg-ink" />
        ))}
      </div>
    </Stage>
  );
}
