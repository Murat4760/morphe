"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import AttractButton from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

function useHoverSelfDemo(rootRef: RefObject<HTMLDivElement | null>, active: boolean) {
  useEffect(() => {
    if (!active) return undefined;
    const root = rootRef.current;
    const scope = root?.querySelector<HTMLElement>(".attract-demo-scope");
    const canvas = scope?.querySelector("canvas");
    if (!root || !scope || !canvas) return undefined;

    let raf = 0;
    let finished = false;
    let start = 0;
    let leaveTimer = 0;
    const duration = 1700;

    const leave = () => {
      scope.dispatchEvent(new PointerEvent("pointerleave", { bubbles: false, pointerType: "mouse" }));
    };
    const drive = (now: number) => {
      if (finished) return;
      const rect = canvas.getBoundingClientRect();
      const progress = Math.min(1, (now - start) / duration);
      const angle = -2.15 + progress * 2.65;
      const x = rect.left + rect.width / 2 + Math.cos(angle) * rect.width * 0.28;
      const y = rect.top + rect.height / 2 + Math.sin(angle) * rect.height * 0.28;
      scope.dispatchEvent(new PointerEvent("pointermove", {
        bubbles: false,
        clientX: x,
        clientY: y,
        pointerType: "mouse",
      }));
      if (progress < 1) {
        raf = requestAnimationFrame(drive);
      } else {
        finished = true;
        leaveTimer = window.setTimeout(leave, 120);
      }
    };

    const timer = window.setTimeout(() => {
      start = performance.now();
      raf = requestAnimationFrame(drive);
    }, 250);
    const stopForRealPointer = () => {
      finished = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.clearTimeout(leaveTimer);
    };
    root.addEventListener("pointermove", stopForRealPointer, { once: true });

    return () => {
      finished = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.clearTimeout(leaveTimer);
      root.removeEventListener("pointermove", stopForRealPointer);
    };
  }, [rootRef, active]);
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  useHoverSelfDemo(rootRef, reducedFrame === false);

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full flex-col px-[5cqw] pb-[20cqw] pt-[4cqw]">
        <div className="flex items-center justify-between gap-[3cqw] border-b border-rail pb-[2.5cqw]">
          <p className="font-mono text-[5cqw] font-semibold uppercase leading-none tracking-[0.06em] text-ink">
            Our kitchen
          </p>
          <p className="font-mono text-[4.8cqw] leading-none text-steel">020 7946 0100</p>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <AttractButton
            density={1.05}
            radius={28}
            containerClassName="attract-demo-scope"
            className="h-[11.5cqw] min-w-[48cqw] gap-[2cqw] rounded-[2.2cqw] px-[5cqw] text-[5.2cqw] font-semibold [&_svg]:size-[4.8cqw]"
          >
            Book a table
          </AttractButton>
        </div>
        <p className="text-center text-[4.8cqw] leading-snug text-steel">
          Dinner 18:00 to 22:00 · tables for two to six
        </p>
      </div>
    </div>
  );
}
