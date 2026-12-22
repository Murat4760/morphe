"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import GradeBeforeAfterHold from "./component";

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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [held, setHeld] = useState(false);
  const [split, setSplit] = useState(true);
  const interacted = useRef(false);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!interacted.current) setHeld(true);
      }, 2500),
      window.setTimeout(() => {
        if (!interacted.current) setHeld(false);
      }, 3550),
      window.setTimeout(() => {
        if (!interacted.current) setHeld(true);
      }, 5000),
      window.setTimeout(() => {
        if (!interacted.current) setHeld(false);
      }, 6050),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedFrame]);

  const changeHeld = (next: boolean) => {
    interacted.current = true;
    setHeld(next);
  };

  const changeSplit = (next: boolean) => {
    interacted.current = true;
    setSplit(next);
  };

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[3%] pt-[2.8%]">
        <section className="shelf w-[94cqw] p-[2.2cqw] text-[4cqw]" aria-label="Promo frame grade review">
          <div className="mb-[1.2cqw] flex items-baseline justify-between gap-[2cqw]">
            <h2 className="display text-[5cqw] leading-none">Wide: dining room</h2>
            <p className="font-mono text-[3cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
              Grade check
            </p>
          </div>
          <GradeBeforeAfterHold
            src="/library/samples/06.webp"
            alt="Dining room tables set for dinner"
            width={1200}
            height={900}
            timecode="00:00:12:08"
            gradeName="Amber room"
            held={held}
            onHeldChange={changeHeld}
            split={split}
            onSplitChange={changeSplit}
          />
        </section>
      </div>
    </div>
  );
}
