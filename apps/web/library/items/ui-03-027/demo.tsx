"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import RainGlassBackground from "./component";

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
  return (
    <Stage>
      <style>{`
        .rain-root { min-height: 420px !important; height: 420px !important; }
        .rain-root > div:last-child { min-height: 420px !important; gap: 16px !important; padding: 84px 24px 30px !important; justify-content: flex-start !important; }
        .rain-root h2 { max-width: 430px !important; font-size: 44px !important; line-height: 0.96 !important; letter-spacing: -0.04em !important; }
        .rain-root p { max-width: 370px !important; font-size: 21px !important; line-height: 1.2 !important; color: #27272a !important; }
      `}</style>
      <RainGlassBackground
        className="rain-root"
        interactive
        rain={0.72}
        src="/library/samples/06.webp"
        title="Warm inside when it rains."
      >
        <p>Soup, bread and tea all afternoon. Wipe the glass.</p>
      </RainGlassBackground>
    </Stage>
  );
}
