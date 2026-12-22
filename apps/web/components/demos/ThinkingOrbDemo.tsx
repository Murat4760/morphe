"use client";

import { useState } from "react";
import { ThinkingOrb } from "thinking-orbs";
import { PlayControl, Stage, useReducedMotion } from "@/components/demos/demo-kit";

const STATES = ["working", "searching", "solving", "listening", "connecting", "weaving", "composing", "breathing", "shaping"] as const;
type OrbState = (typeof STATES)[number];

export default function ThinkingOrbDemo() {
  const reduced = useReducedMotion();
  const [state, setState] = useState<OrbState>("working");
  const [playing, setPlaying] = useState(false);
  return (
    <Stage controls={<PlayControl reduced={reduced} label={playing ? "Pause" : "Play"} onPress={() => setPlaying((p) => !p)} />}>
      <div className="flex w-full flex-col items-center gap-6">
        <div className="flex h-24 w-24 items-center justify-center rounded-card border border-rail bg-white">
          <ThinkingOrb state={state} size={64} theme="light" paused={!playing || reduced} aria-label={`Thinking orb, ${state}`} />
        </div>
        <label className="block text-t14 font-semibold">
          State
          <select className="field mt-1 font-normal" value={state} onChange={(e) => setState(e.target.value as OrbState)}>
            {STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>
    </Stage>
  );
}
