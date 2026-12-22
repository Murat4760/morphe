"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import ShapeTransition from "./component";

const stageWidth = 560;
const stageHeight = 420;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = outer.current;
    if (!element) return undefined;
    const update = () => setScale(Math.max(0.1, element.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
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
  const stripesButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => stripesButton.current?.click(), 650);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <Stage>
      <style>{`
        .cook { position: absolute; left: 20px; top: 10px; width: 520px; padding: 10px 14px; display: grid; gap: 6px; }
        .cook-head h1 { font-size: 28px; line-height: 1; font-weight: 700; }
        .cook-head p { margin-top: 5px; font-size: 19px; line-height: 1; }
        .cook .mute { color: var(--color-steel, #5c666b); }
        .cook-screen { --shape-color: var(--color-plate, #f2c200); border: 2px solid var(--color-ink, #14181a); border-radius: 8px; background: #fff; }
        .step { display: grid; grid-template-columns: 116px 1fr; gap: 13px; align-items: center; min-height: 140px; padding: 12px 16px; background: #fff; }
        .step svg { width: 116px; height: 87px; color: var(--color-ink, #14181a); }
        .step h2 { font-size: 32px; line-height: 1.02; font-weight: 650; margin: 2px 0 5px; }
        .step p.mute { font-size: 26px; line-height: 1.08; }
        .step-n { font-size: 19px; line-height: 1; font-weight: 700; color: #8a6500; }
        .cook-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 19px; }
        .cook-bar .mute { margin-right: auto; }
        .cook-bar button { min-height: 42px; padding: 5px 15px; border: 2px solid var(--color-ink, #14181a); border-radius: 7px; background: #fff; color: inherit; font: inherit; font-weight: 650; cursor: pointer; }
        .cook-bar button:hover, .cook-bar button:focus-visible { border-color: #8a6500; color: #8a6500; }
      `}</style>
      <section className="cook shelf" aria-labelledby="cook-h">
        <header className="cook-head">
          <h1 id="cook-h">Coconut rice, two steps</h1>
          <p className="mute">Serves 4, about 40 min</p>
        </header>
        <ShapeTransition id="cook-views" className="cook-screen">
          <article className="step is-current">
            <svg viewBox="0 0 120 90" aria-hidden="true">
              <ellipse cx="60" cy="62" rx="40" ry="12" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M20 62 Q22 80 60 80 Q98 80 100 62" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <g fill="currentColor"><ellipse cx="46" cy="58" rx="3" ry="1.5" /><ellipse cx="58" cy="61" rx="3" ry="1.5" /><ellipse cx="70" cy="57" rx="3" ry="1.5" /><ellipse cx="64" cy="54" rx="3" ry="1.5" /><ellipse cx="52" cy="64" rx="3" ry="1.5" /></g>
              <path d="M60 18 v24 M52 34 l8 8 l8 -8" fill="none" stroke="#8a6500" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div><p className="step-n num">Step 1 of 2</p><h2>Rinse the rice</h2><p className="mute">Wash two cups until the water runs clear.</p></div>
          </article>
          <article className="step">
            <svg viewBox="0 0 120 90" aria-hidden="true">
              <path d="M24 40 h72 v30 a10 10 0 0 1 -10 10 h-52 a10 10 0 0 1 -10 -10Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M16 40 h88" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M40 30 c0 -6 6 -6 6 -12 M60 30 c0 -6 6 -6 6 -12 M80 30 c0 -6 6 -6 6 -12" fill="none" stroke="#8a6500" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M30 52 h60" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
            </svg>
            <div><p className="step-n num">Step 2 of 2</p><h2>Simmer in coconut milk</h2><p className="mute">Add coconut milk and salt. Simmer low.</p></div>
          </article>
        </ShapeTransition>
        <div className="cook-bar">
          <span className="mute">Next step:</span>
          <button type="button" data-shape-go="sweep" aria-controls="cook-views">Sweep</button>
          <button ref={stripesButton} type="button" data-shape-go="stripes" aria-controls="cook-views">Stripes</button>
          <button type="button" data-shape-go="circle" aria-controls="cook-views">Circle</button>
        </div>
      </section>
    </Stage>
  );
}
