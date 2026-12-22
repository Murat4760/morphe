"use client";

import { useEffect, useState } from "react";

import GlitchText from "./component";

export default function Demo() {
  const [text, setText] = useState("Tonight's special");

  useEffect(() => {
    const timer = window.setTimeout(() => setText("Wood fired fish"), 1400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[5%] pb-[22%] text-center text-ink">
      <div>
        <p className="font-mono text-[4cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
          Kitchen note
        </p>
        <div className="display mt-[2cqw] text-[7cqw] leading-none tracking-[-0.03em]">
          <GlitchText as="h1" text={text} intensity="strong" className="text-ink" />
        </div>
        <p className="mx-auto mt-[2.5cqw] max-w-[34ch] text-[4.4cqw] leading-snug text-steel">
          Lemon, herbs and brown butter · £19
        </p>
      </div>
    </div>
  );
}
