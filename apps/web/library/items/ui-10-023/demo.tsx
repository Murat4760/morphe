"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import { TimerDisplay, TimerIcon, TimerRoot, useTimer } from "./component";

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
  const [paused, setPaused] = useState(false);
  const shouldRun = reducedFrame === false && !paused;
  const { formattedTime, isRunning } = useTimer({
    loading: shouldRun,
    resetOnLoadingChange: false,
    format: "MM:SS",
  });

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[4%] pb-[20%] text-ink">
      <div className="shelf w-[86cqw] p-[4cqw]">
        <div className="flex items-center justify-between gap-[3cqw]">
          <p className="text-[4.8cqw] font-semibold leading-none">Mint tea prep</p>
          <p className="whitespace-nowrap text-[3.9cqw] leading-none text-steel">{isRunning ? "Steeping" : "Ready"}</p>
        </div>
        <div className="mt-[3cqw] flex justify-center">
          <TimerRoot variant="outline" size="lg" className="scale-[1.45] bg-white text-ink">
            <TimerIcon size="lg" loading={isRunning} />
            <TimerDisplay size="lg" time={formattedTime.display} label="Tea steeping timer" />
          </TimerRoot>
        </div>
        <div className="mt-[3cqw] grid grid-cols-2 gap-[2cqw]">
          <button
            type="button"
            onClick={() => setPaused(false)}
            className="h-[max(44px,7cqw)] rounded-[1.8cqw] border border-ink bg-ink px-[3cqw] text-[4.2cqw] font-semibold text-paper transition-[background-color,color] duration-150 hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Start
          </button>
          <button
            type="button"
            onClick={() => setPaused(true)}
            className="h-[max(44px,7cqw)] rounded-[1.8cqw] border border-ink bg-white px-[3cqw] text-[4.2cqw] font-semibold text-ink transition-[background-color,color] duration-150 hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Pause
          </button>
        </div>
      </div>
    </div>
  );
}
