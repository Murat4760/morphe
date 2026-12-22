"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import { SlidingNumber } from "./component";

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

const covers = [118, 126, 131, 139, 147, 152];
const free = [14, 11, 9, 7, 4, 2];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timer = setInterval(() => setStep((s) => (s + 1) % covers.length), 1400);
    return () => clearInterval(timer);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      {reducedFrame !== null && (
        <div className="flex h-full w-full flex-col items-center gap-[4cqw] px-[6cqw] pt-[8cqw]">
          <div className="text-center">
            <div className="display flex justify-center text-[17cqw] leading-none">
              {reducedFrame ? <span>{covers[0]}</span> : <SlidingNumber value={covers[step]} />}
            </div>
            <p className="mt-[1.5cqw] text-[5cqw] font-semibold text-steel">guests booked tonight</p>
          </div>
          <div className="shelf flex items-center gap-[3cqw] px-[4cqw] py-[2cqw]">
            <div className="display flex text-[8cqw] leading-none">
              {reducedFrame ? <span>{free[0]}</span> : <SlidingNumber value={free[step]} padStart />}
            </div>
            <p className="text-[5cqw] text-steel">tables free</p>
          </div>
        </div>
      )}
    </div>
  );
}
