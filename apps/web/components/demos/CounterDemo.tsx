"use client";

import { useState } from "react";
import { PlayControl, Stage, useReducedMotion } from "@/components/demos/demo-kit";
import Counter, { Formatter } from "@/components/demos/vendor/animata/counter";

const TARGET = 12500;

export default function CounterDemo() {
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  return (
    <Stage controls={<PlayControl reduced={reduced} label={run ? "Replay" : "Play"} onPress={() => setRun((n) => n + 1)} />}>
      <div className="text-center">
        {run && !reduced ? (
          <Counter key={run} targetValue={TARGET} className="text-t64 font-bold text-ink" />
        ) : (
          <span className="text-t64 font-bold text-ink">{Formatter.number(TARGET)}</span>
        )}
        <p className="mt-2 text-t14 text-steel">Sample number</p>
      </div>
    </Stage>
  );
}
