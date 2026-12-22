"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TextEffect } from "@/library/items/ui-01-001/component";

const wide = "'wght' 120, 'wdth' 125";
const heavy = "'wght' 900, 'wdth' 100";
const hold = 7000;

function variants(from: string, to: string) {
  return {
    container: { hidden: {}, visible: { transition: { staggerChildren: 0.16 } } },
    item: { hidden: { fontVariationSettings: from }, visible: { fontVariationSettings: to } },
  };
}

function useReducedAfterMount() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduce;
}

export default function MorpheWord() {
  const reduce = useReducedAfterMount();
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduce || paused) return undefined;
    const timer = window.setTimeout(() => setStep((current) => current + 1), step === 0 ? 1200 : hold);
    return () => window.clearTimeout(timer);
  }, [step, reduce, paused]);

  const toHeavy = step % 2 === 1;
  const from = step === 0 ? wide : toHeavy ? wide : heavy;
  const to = step === 0 ? wide : toHeavy ? heavy : wide;

  return (
    <div className="@container">
      {reduce ? (
        <h1 className="m-hero-word text-[24cqi]" style={{ fontVariationSettings: wide }}>
          Morphe
        </h1>
      ) : (
        <TextEffect
          key={step}
          as="h1"
          per="char"
          variants={variants(from, to)}
          segmentTransition={{ duration: 2.6, ease: [0.45, 0, 0.55, 1] }}
          className="m-hero-word text-[24cqi]"
        >
          Morphe
        </TextEffect>
      )}
      <div className="m-entry mt-4 items-baseline sm:mt-6">
        <span className="m-num">12</span>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-m-15 text-m-ink-2">
          <span>
            <Link href="/library/ui-01-001" className="m-link font-semibold">
              Text effect
            </Link>{" "}
            slowly changes the shape of the name, from thin to heavy and back.
          </span>
          {!reduce && (
            <button type="button" className="m-btn m-btn-quiet px-3" onClick={() => setPaused((value) => !value)}>
              {paused ? "Resume" : "Pause"}
            </button>
          )}
        </p>
      </div>
    </div>
  );
}
