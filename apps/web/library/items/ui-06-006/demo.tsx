"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import LineHoverLink from "./component";

const stageWidth = 280;
const stageHeight = 154;

const preventDemoNavigation = (event: MouseEvent<HTMLAnchorElement>) => {
  event.preventDefault();
};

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
  const rootRef = useRef<HTMLDivElement>(null);
  const systemReducedMotion = useReducedMotion();
  const [inPreview, setInPreview] = useState(false);

  useEffect(() => {
    setInPreview(Boolean(rootRef.current?.closest("[data-preview-item]")));
  }, []);

  useEffect(() => {
    if ((systemReducedMotion !== false && !inPreview) || !rootRef.current) return undefined;
    const root = rootRef.current;
    let stopped = false;
    const timers: number[] = [];
    const focusLink = (index: number) => {
      if (!stopped) root.querySelector<HTMLAnchorElement>(`[data-demo-link="${index}"]`)?.focus();
    };
    const blurLinks = () => {
      const active = document.activeElement;
      if (!stopped && active instanceof HTMLAnchorElement && root.contains(active)) active.blur();
    };
    const stop = () => {
      stopped = true;
      timers.forEach(window.clearTimeout);
    };
    timers.push(
      window.setTimeout(() => focusLink(0), 1450),
      window.setTimeout(() => focusLink(1), 3150),
      window.setTimeout(blurLinks, 4650),
    );
    root.addEventListener("pointerdown", stop, true);
    root.addEventListener("keydown", stop, true);
    return () => {
      stop();
      root.removeEventListener("pointerdown", stop, true);
      root.removeEventListener("keydown", stop, true);
    };
  }, [inPreview, systemReducedMotion]);

  return (
    <Stage>
      <div ref={rootRef} className="flex h-full w-full flex-col bg-paper px-[10px] pt-[9px] text-ink">
        <div className="flex items-center justify-end gap-2">
          <p className="text-[11px] font-semibold leading-none text-steel">12:00–22:30</p>
        </div>
        <div className="shelf mt-[8px] flex-1 px-[11px] py-[9px]">
          <div className="flex items-end justify-between gap-3">
            <h2 className="display text-[19px] leading-none">Eat and drink</h2>
            <p className="text-[11px] font-semibold leading-none text-steel underline underline-offset-2">000 000 0000</p>
          </div>
          <nav aria-label="Restaurant sections" className="mt-[11px] grid grid-cols-2 gap-x-[18px] gap-y-[9px]">
            <LineHoverLink data-demo-link="0" variant="double" href="#menu" onClick={preventDemoNavigation} className="text-[17px] font-bold leading-[1.1]">Menu</LineHoverLink>
            <LineHoverLink data-demo-link="1" variant="slide" href="#booking" onClick={preventDemoNavigation} className="text-[17px] font-bold leading-[1.1]">Book a table</LineHoverLink>
            <LineHoverLink variant="grow" href="#wine" onClick={preventDemoNavigation} className="text-[17px] font-bold leading-[1.1]">Wine list</LineHoverLink>
            <LineHoverLink variant="fade" href="#hours" onClick={preventDemoNavigation} className="text-[17px] font-bold leading-[1.1]">Hours</LineHoverLink>
          </nav>
        </div>
      </div>
    </Stage>
  );
}
