"use client";

import { useState } from "react";
import { PlayControl, Stage, useReducedMotion } from "@/components/demos/demo-kit";
import { TextEffect } from "@/components/demos/vendor/motion-primitives/text-effect";

const SENTENCE = "Every kit sits on a shelf and is picked by its code.";

export default function TextEffectDemo() {
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  return (
    <Stage controls={<PlayControl reduced={reduced} label={run ? "Replay" : "Play"} onPress={() => setRun((n) => n + 1)} />}>
      {run && !reduced ? (
        <TextEffect key={run} per="word" preset="blur" className="max-w-[26ch] text-center text-t28 font-semibold text-foreground">
          {SENTENCE}
        </TextEffect>
      ) : (
        <p className="max-w-[26ch] text-center text-t28 font-semibold text-foreground">{SENTENCE}</p>
      )}
    </Stage>
  );
}
