"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { GlowEffect } from "./component";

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

const linkClass = "inline-flex min-h-11 items-center px-[1.6cqw] text-[4.2cqw] font-semibold leading-none text-steel hover:text-ink focus-visible:outline-ink";

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full flex-col items-center px-[5cqw] pt-[4cqw]">
        <h2 className="display text-center text-[7cqw] leading-none">Find your table</h2>
        <nav aria-label="Restaurant sections" className="shelf mt-[2.5cqw] flex w-[90cqw] items-center justify-between rounded-[2cqw] p-[1.6cqw]">
          <div className="flex items-center gap-[0.4cqw]">
            <a className={linkClass} href="#menu">Menu</a>
            <a className={linkClass} href="#hours">Hours</a>
            <a className={linkClass} href="#find-us">Find us</a>
          </div>
          <div className="relative ml-[2cqw] shrink-0">
            {reducedFrame !== null && (
              <GlowEffect
                colors={["#f2c200", "#5c666b", "#f2c200", "#c9cec8"]}
                mode={reducedFrame ? "static" : "rotate"}
                blur="soft"
                duration={5}
                scale={1.08}
              />
            )}
            <a
              className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-[1.6cqw] bg-ink px-[3.2cqw] py-[1.8cqw] text-[4.4cqw] font-semibold leading-none text-paper hover:bg-steel"
              href="#book-a-table"
            >
              Book
            </a>
          </div>
        </nav>
        <p className="mt-[1.8cqw] text-center text-[4.2cqw] font-medium leading-snug text-steel">
          Dinner 18:00–23:00 · 000 000 0000
        </p>
      </div>
    </div>
  );
}
