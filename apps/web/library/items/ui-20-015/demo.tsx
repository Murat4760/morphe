"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import LegalReturnStrip from "./component";

const stageWidth = 560;
const stageHeight = 420;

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
  const keepClicksLocal = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("a")) {
      event.preventDefault();
    }
  };

  return (
    <Stage>
      <style>{`
        .legal-demo > div { max-width: none; gap: 14px; padding: 22px 18px; }
        .legal-demo p, .legal-demo nav ul, .legal-demo nav + a { font-size: 25px; line-height: 1.15; }
        .legal-demo p { white-space: nowrap; }
        .legal-demo nav ul { gap: 20px; }
        .legal-demo > div > div { gap: 22px; }
        .legal-demo nav + a { padding-top: 6px; padding-bottom: 6px; gap: 6px; }
        .legal-demo nav + a svg { width: 28px; height: 28px; }
      `}</style>
      <div className="flex h-full items-start justify-center pt-[118px]" onClickCapture={keepClicksLocal}>
        <div className="legal-demo w-full">
          <LegalReturnStrip
            copyright="© 2026 Kitchen."
            links={[
              { label: "Privacy", href: "#privacy" },
              { label: "Terms", href: "#terms" },
              { label: "Cookies", href: "#cookies" },
            ]}
          />
        </div>
      </div>
    </Stage>
  );
}
