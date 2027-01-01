"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { motion } from "motion/react";
import { ShiftCard } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

const photo = "/library/samples/03.webp";
const photoAlt = "Adana kebab with rice";

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const interruptedRef = useRef(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const open = reducedFrame === true ? true : demoOpen;

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timers = [
      window.setTimeout(() => !interruptedRef.current && setDemoOpen(true), 520),
      window.setTimeout(() => !interruptedRef.current && setDemoOpen(false), 2350),
      window.setTimeout(() => !interruptedRef.current && setDemoOpen(true), 3650),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedFrame]);

  const interrupt = () => {
    interruptedRef.current = true;
  };

  const topContent = (
    <div className="relative z-10 w-[72%] rounded-lg border border-rail bg-paper px-[2.2cqw] py-[1.3cqw] text-ink shadow-sm">
      <p className="text-[clamp(0.58rem,2.2cqw,0.78rem)] font-semibold leading-none text-steel">Today’s plate</p>
      <h3 className="mt-[0.5cqw] text-[clamp(0.82rem,3.5cqw,1.1rem)] font-bold leading-none">Adana kebab</h3>
    </div>
  );

  const topAnimateContent = (
    <motion.img
      transition={{ duration: 0.3, ease: "circIn" }}
      src={photo}
      layoutId="dish-photo"
      width={1200}
      height={900}
      alt={photoAlt}
      className="absolute top-1 right-2 aspect-[4/3] h-[clamp(2rem,9cqw,4.3rem)] w-auto rounded-md border border-white object-cover shadow-lg"
    />
  );

  const middleContent = (
    <motion.img
      src={photo}
      layoutId="dish-photo"
      width={1200}
      height={900}
      alt={photoAlt}
      className="aspect-[4/3] h-[clamp(3.2rem,21cqw,9rem)] w-auto rounded-lg border-2 border-white object-cover"
    />
  );

  const bottomContent = (
    <div className="flex w-full flex-col rounded-t-lg border-t border-rail bg-white px-[2.5cqw] pb-[2cqw] text-ink">
      <div className="flex h-8 shrink-0 items-center justify-between gap-3 font-semibold">
        <p className="min-w-0 truncate text-[clamp(0.76rem,3cqw,0.95rem)] leading-none">Adana kebab</p>
        <p className="shrink-0 text-[clamp(0.78rem,3.1cqw,1rem)] leading-none tabular-nums">$18</p>
      </div>
      <p className="text-[clamp(0.68rem,2.7cqw,0.86rem)] font-medium leading-[1.22] text-pretty">
        Hand-minced lamb with pepper paste, bulgur, grilled tomato and sumac onion.
      </p>
      <p className="mt-[1cqw] border-t border-rail pt-[1cqw] text-[clamp(0.62rem,2.45cqw,0.78rem)] font-semibold leading-[1.18] text-steel">
        Allergens: wheat, sesame. Ask before ordering if you have an allergy.
      </p>
    </div>
  );

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper pb-[max(58px,18%)] text-ink"
      onPointerDownCapture={interrupt}
      onKeyDownCapture={interrupt}
    >
      <div className="aspect-[10/9] w-[min(60cqw,24rem)] py-[1cqw]">
        <ShiftCard
          aria-label="Adana kebab dish details"
          className="h-full bg-card p-2"
          open={open}
          topContent={topContent}
          topAnimateContent={topAnimateContent}
          middleContent={middleContent}
          bottomContent={bottomContent}
        />
      </div>
    </div>
  );
}
