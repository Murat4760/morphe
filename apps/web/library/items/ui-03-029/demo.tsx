"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import SplitFlapText from "./component";

const stageWidth = 640;
const stageHeight = 352;
const words = ["SOUP 12:00", "SOUP 12:30", "SOUP 12:45"];

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

export default function Demo() {
  return (
    <div className="h-full w-full">
      <Stage>
        <section className="flex h-full flex-col items-center justify-center px-10 py-8 text-center" aria-labelledby="flap-heading">
          <p className="m-0 font-mono text-[14px] font-semibold uppercase tracking-[0.12em] text-steel">
            Today&apos;s special
          </p>
          <h2 id="flap-heading" className="sr-only">Today&apos;s special board</h2>
          <div className="mt-5 rounded-[10px] border border-rail bg-white p-4 shadow-[0_14px_35px_rgb(20_24_26/0.10)]">
            <SplitFlapText
              words={words}
              interval={1050}
              length={10}
              className="text-[52px]"
              tileClassName="bg-ink text-paper shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]"
            />
          </div>
          <p className="m-0 mt-5 max-w-[38ch] text-[17px] leading-snug text-steel">
            Celeriac soup with bread, £7. First serving at 12:00.
          </p>
        </section>
      </Stage>
    </div>
  );
}
