"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { InputField } from "./component";

const stageWidth = 280;
const stageHeight = 210;
const phone = "000 000 0000";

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
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [value, setValue] = useState("");

  useEffect(() => {
    if (reducedFrame === null) return undefined;
    if (reducedFrame) {
      const timer = window.setTimeout(() => setValue(phone), 0);
      return () => window.clearTimeout(timer);
    }

    const timers: number[] = [];
    timers.push(window.setTimeout(() => setValue(""), 0));
    Array.from(phone).forEach((_, index) => {
      timers.push(window.setTimeout(() => setValue(phone.slice(0, index + 1)), 520 + index * 95));
    });
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedFrame]);

  return (
    <Stage>
      <div ref={rootRef} className="flex h-full w-full flex-col px-5 pt-5">
        <div style={{ "--fd-in-accent": "var(--color-steel)" } as React.CSSProperties}>
          {reducedFrame !== null ? (
            <InputField
              label="Phone number"
              type="tel"
              inputMode="tel"
              name="phone"
              autoComplete="tel"
              value={value}
              onChange={setValue}
              helper="We call if the table changes."
              clearable
            />
          ) : null}
        </div>
      </div>
    </Stage>
  );
}
