"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

import { Confetti, ConfettiButton, type ConfettiRef } from "./component";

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

const colors = ["#f2c200", "#14181a", "#5c666b", "#c9cec8"];
const burstOptions = {
  particleCount: 130,
  scalar: 1.6,
  spread: 75,
  startVelocity: 38,
  origin: { x: 0.5, y: 0.5 },
  colors,
};

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const ref = useRef<ConfettiRef>(null);
  const burst = useCallback(() => {
    void ref.current?.fire(burstOptions);
  }, []);

  useEffect(() => {
    if (reducedFrame === false) burst();
  }, [burst, reducedFrame]);

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full flex-col items-center px-[6cqw] pt-[14cqw]">
        <h2 className="display text-center text-[9cqw]">Table booked</h2>
        <p className="mt-[2cqw] text-center text-[5cqw] text-steel">Thursday, 7:30 pm, four guests</p>
        <ConfettiButton
          onClick={(event) => {
            event.preventDefault();
            burst();
          }}
          className="relative z-10 mt-[5cqw] rounded-[1.5cqw] bg-ink px-[5cqw] py-[2.5cqw] text-[5cqw] font-semibold text-paper"
        >
          Celebrate
        </ConfettiButton>
        <Confetti
          ref={ref}
          manualstart
          aria-hidden
          className="pointer-events-none absolute inset-0 size-full"
        />
      </div>
    </div>
  );
}
