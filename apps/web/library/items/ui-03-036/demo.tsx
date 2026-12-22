"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import LiquidSlider from "./component";

const DESIGN_WIDTH = 280;
const DESIGN_HEIGHT = 360;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function useFitZoom(ref: RefObject<HTMLDivElement | null>, ready: boolean) {
  const [zoom, setZoom] = useState(0.4);

  useEffect(() => {
    if (!ready) return undefined;
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      setZoom(Math.min(rect.width / DESIGN_WIDTH, rect.height / DESIGN_HEIGHT));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, ready]);

  return zoom;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const zoom = useFitZoom(stageRef, reduced !== null);
  const [value, setValue] = useState(650);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => setValue(1050), 1100),
      window.setTimeout(() => setValue(500), 3300),
      window.setTimeout(() => setValue(1050), 5500),
      window.setTimeout(() => setValue(750), 7200),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [reduced]);

  if (reduced === null) return <div ref={rootRef} className="h-full w-full bg-paper" />;

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full px-[4cqw] pt-[2cqw]">
        <section className="w-[47cqw] pr-[2cqw]" aria-label="Carafe choice">
          <p className="font-mono text-[3.5cqw] font-semibold uppercase leading-none tracking-[0.08em] text-steel">
            Table drinks
          </p>
          <h2 className="display mt-[1.5cqw] text-[7cqw] leading-none">Pour size</h2>
          <p className="mt-[2cqw] text-[4cqw] leading-snug text-steel">
            Mint lemonade, £8.
          </p>
          <p className="mt-[1cqw] text-[3.7cqw] leading-snug text-steel">No common allergens.</p>
          <p className="mt-[2.2cqw] text-[4.6cqw] font-semibold tabular-nums" aria-live="polite">
            {value} ml selected
          </p>
          <div className="mt-[1.8cqw] border-t border-rail pt-[1.3cqw] text-[3.5cqw] leading-snug text-steel">
            <p>Open 12:00 to 22:00</p>
            <p>Bookings 020 123 4567</p>
          </div>
        </section>
        <div ref={stageRef} className="h-[52cqw] flex-1">
          <div className="flex h-full justify-center">
            <div style={{ width: DESIGN_WIDTH * zoom, height: DESIGN_HEIGHT * zoom }}>
              <div
                style={{
                  width: DESIGN_WIDTH,
                  height: DESIGN_HEIGHT,
                  transform: `scale(${zoom})`,
                  transformOrigin: "top left",
                }}
              >
                <LiquidSlider
                  value={value}
                  onValueChange={setValue}
                  min={0}
                  max={1200}
                  step={50}
                  unit="ml"
                  label="Mint lemonade"
                  className="border-rail bg-white text-ink focus-visible:outline-ink"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
