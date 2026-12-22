"use client";

import { CalendarCheck, MapPin, Menu, Phone } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { TooltipNavbar, type TooltipItem } from "./component";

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

const items: TooltipItem[] = [
  { icon: <Menu className="h-full w-full" />, label: "Menu", labelHasKeyword: false },
  { icon: <CalendarCheck className="h-full w-full" />, label: "Book", labelHasKeyword: false },
  { icon: <Phone className="h-full w-full" />, label: "Call", labelHasKeyword: false },
  { icon: <MapPin className="h-full w-full" />, label: "Map", labelHasKeyword: false },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [cycleIndex, setCycleIndex] = useState(1);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timer = window.setInterval(() => {
      setCycleIndex((index) => (index + 1) % items.length);
    }, 1900);
    return () => window.clearInterval(timer);
  }, [reducedFrame]);

  const activeIndex = reducedFrame === false ? cycleIndex : null;

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-white text-ink">
      <style>{`
        .tooltip-demo .theme-injected .z-10 { padding: clamp(6px, 1.8cqw, 11px); border-radius: clamp(8px, 2.4cqw, 14px); }
        .tooltip-demo .theme-injected .z-10 button { min-width: clamp(44px, 10cqw, 64px); min-height: clamp(44px, 10cqw, 64px); }
        .tooltip-demo .theme-injected .z-10 button > div { width: clamp(40px, 9cqw, 58px); height: clamp(40px, 9cqw, 58px); padding: clamp(6px, 1.7cqw, 10px); }
        .tooltip-demo .theme-injected .text-sm { font-size: clamp(14px, 4.2cqw, 24px) !important; line-height: 1.2; }
        .tooltip-demo .theme-injected .h-8 { height: clamp(32px, 7.5cqw, 48px) !important; }
        .tooltip-demo .theme-injected .bottom-16 { bottom: clamp(64px, 18cqw, 112px) !important; }
      `}</style>
      <div className="absolute left-1/2 top-[5cqw] w-full -translate-x-1/2 text-center">
        <p className="display text-[6cqw] leading-none">Plan your meal</p>
        <p className="mt-[1.5cqw] text-[3.8cqw] leading-none text-steel">Menu, tables, phone and directions</p>
      </div>
      <div className="tooltip-demo flex h-full items-center justify-center">
        <div className="translate-y-[3cqw]">
          <TooltipNavbar items={items} activeIndex={activeIndex} tooltipDelay={120} />
        </div>
      </div>
    </div>
  );
}
