"use client";

import { useState } from "react";
import { PlayControl, Stage, useReducedMotion } from "@/components/demos/demo-kit";
import { Ring } from "@/components/demos/vendor/loading-ui/ring";

export default function RingDemo() {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const style = { animationPlayState: playing && !reduced ? "running" : "paused" } as const;
  return (
    <Stage controls={<PlayControl reduced={reduced} label={playing ? "Pause" : "Play"} onPress={() => setPlaying((p) => !p)} />}>
      <div className="flex items-center justify-center gap-8 text-ink" role="img" aria-label="Three loading rings in different sizes">
        <Ring className="size-6" style={style} aria-hidden="true" />
        <Ring className="size-10" style={style} aria-hidden="true" />
        <Ring className="size-16" style={style} aria-hidden="true" />
      </div>
    </Stage>
  );
}
