"use client";

import { useState } from "react";
import "@/components/demos/AnimatedRaysDemo.css";
import { PlayControl, Stage, useReducedMotion } from "@/components/demos/demo-kit";
import { AnimatedRays } from "@/components/demos/vendor/vengeance-ui/animated-rays";

export default function AnimatedRaysDemo() {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  return (
    <Stage controls={<PlayControl reduced={reduced} label={playing ? "Pause" : "Play"} onPress={() => setPlaying((p) => !p)} />}>
      <div className="demo-rays h-56 w-full max-w-xl overflow-hidden rounded-card border border-rail bg-white" data-playing={playing && !reduced}>
        <AnimatedRays>
          <p className="px-4 text-center text-t28 font-semibold text-ink">Every kit has a code.</p>
        </AnimatedRays>
      </div>
    </Stage>
  );
}
