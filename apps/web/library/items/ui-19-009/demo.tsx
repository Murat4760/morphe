"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import CustomBlendAdjustment from "./component";

const stageWidth = 500;
const stageHeight = 275;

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
  const [scoops, setScoops] = useState(1.25);

  return (
    <Stage>
      <style>{`
        .blend-demo {
          width: 420px;
          padding: 18px;
          display: grid;
          gap: 12px;
        }
        .blend-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 20px;
        }
        .blend-title {
          font-size: 24px;
          font-weight: 750;
          line-height: 1;
          letter-spacing: -0.02em;
        }
        .blend-price {
          font-size: 20px;
          font-weight: 700;
          line-height: 1;
        }
        .blend-copy {
          margin-top: 5px;
          color: var(--color-steel);
          font-size: 15px;
          line-height: 1.25;
        }
        .blend-control {
          padding-top: 2px;
        }
        .blend-control [data-slot="label"] {
          color: var(--color-ink);
          font-size: 17px;
          line-height: 1.1;
        }
        .blend-control [data-slot="input"] {
          width: 58px;
          height: 34px;
          border-color: var(--color-rail);
          background: var(--color-white);
          font-size: 16px;
        }
        .blend-control [data-slot="button"] {
          width: 34px;
          height: 34px;
        }
        .blend-control [data-slot="button"] svg {
          width: 18px;
          height: 18px;
        }
        .blend-control [data-slot="slider"] {
          min-height: 34px;
        }
        .blend-control [data-slot="slider-track"] {
          height: 6px;
          background: var(--color-rail);
        }
        .blend-control [data-slot="slider-range"] {
          background: var(--color-ink);
        }
        .blend-control [data-slot="slider-thumb"] {
          width: 20px;
          height: 20px;
          border-color: var(--color-ink);
          background: var(--color-white);
        }
        .blend-note {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          border-top: 1px solid var(--color-rail);
          padding-top: 10px;
          color: var(--color-steel);
          font-size: 14px;
          line-height: 1.2;
        }
        .blend-note strong {
          color: var(--color-ink);
          font-weight: 650;
        }
      `}</style>
      <div className="flex h-full items-center justify-center">
        <section className="blend-demo shelf" aria-labelledby="blend-title">
          <div>
            <div className="blend-head">
              <h2 className="blend-title" id="blend-title">Affogato</h2>
              <p className="blend-price">£7</p>
            </div>
            <p className="blend-copy">Vanilla ice cream, espresso and hazelnut crumb.</p>
          </div>
          <CustomBlendAdjustment
            className="blend-control"
            inputLabel="Enter extra ice-cream scoops"
            label="Ice-cream scoops"
            onValueChange={(value) => setScoops(value[0] ?? 1)}
            resetLabel="Reset to original"
          />
          <div className="blend-note">
            <span>Contains milk and nuts</span>
            <strong>{scoops.toFixed(2).replace(/\.00$/, "")} scoops</strong>
          </div>
        </section>
      </div>
    </Stage>
  );
}
