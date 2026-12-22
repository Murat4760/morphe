"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Cta1 } from "./component";

const stageWidth = 560;
const stageHeight = 308;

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

const calendarIcon = (
  <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full border border-ink bg-plate text-ink">
    <svg className="size-6" fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
      <rect height="16" rx="2" width="18" x="3" y="5" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
      <path d="M3 11h18" />
    </svg>
  </span>
);

const arrowIcon = (
  <svg aria-hidden="true" className="size-5" fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

export default function Demo() {
  return (
    <Stage>
      <style>{`
        .cta-demo section { max-width: none; padding-top: 0; padding-bottom: 0; }
        .cta-demo section > div { padding-left: 0; padding-right: 0; }
        .cta-demo section > div > div { gap: 14px; padding: 20px 24px; border-radius: 10px; }
        .cta-demo h2 { font-size: 30px; line-height: 1; }
        .cta-demo p { font-size: 17px; line-height: 1.2; }
        .cta-demo [data-slot=button] { height: 44px; min-height: 44px; font-size: 17px; }
      `}</style>
      <div className="flex h-full items-start justify-center px-5 pt-4">
        <div className="cta-demo w-[508px]">
          <Cta1
            icon={calendarIcon}
            title="Book a table"
            description="Friday tables open from 18:00. Call 000 000 0000 or hold one online."
            buttonText="Call to book"
            buttonLink="tel:0000000000"
            buttonIcon={arrowIcon}
          />
        </div>
      </div>
    </Stage>
  );
}
