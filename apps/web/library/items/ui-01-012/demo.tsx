"use client";

import { Fragment, useEffect, useRef } from "react";

import { InView } from "./component";

const shelves = [
  { text: "Lemon chicken, late greens, and warm bread." },
  { text: "Plum tart, brown butter, cold cream." },
];

export default function Demo() {
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scroller.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!node || reduced) return undefined;

    let frameId = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const span = Math.max(0, node.scrollHeight - node.clientHeight);
      const t = ((now - started) % 4200) / 4200;
      const wave = t < 0.35 ? t / 0.35 : t < 0.72 ? 1 : (1 - t) / 0.28;
      node.scrollTop = span * wave;
      frameId = window.requestAnimationFrame(tick);
    };
    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div ref={scroller} className="h-full overflow-y-auto">
        {shelves.map((shelf, index) => (
          <Fragment key={shelf.text}>
            <div className={index === 0 ? "h-[15%]" : "h-[45%]"} />
            <div className="px-[4cqw]">
              <InView
                variants={{
                  hidden: { opacity: 0, y: 24, filter: "blur(4px)" },
                  visible: { opacity: 1, y: 0, filter: "blur(0px)" },
                }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                viewOptions={{ root: scroller, amount: 0.4 }}
              >
                <div className="shelf p-[4cqw]">
                  <p className="text-[4.2cqw] font-semibold leading-snug">{shelf.text}</p>
                </div>
              </InView>
            </div>
          </Fragment>
        ))}
        <div className="h-[55%]" />
      </div>
    </div>
  );
}
