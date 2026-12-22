"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ScrollArea } from "./component";

const stageWidth = 280;
const stageHeight = 154;

const dishes = [
  ["Adana kebab", "Rice, sumac onion", "₺420", "gluten"],
  ["Baked sea bream", "Lemon, tomato, herbs", "₺520", "fish"],
  ["Chickpea bowl", "Avocado, greens, tahini", "₺310", "sesame"],
  ["Margherita", "Wood oven, basil", "₺330", "gluten, dairy"],
  ["Sliced steak", "Asparagus, pan juices", "₺640", "dairy"],
  ["Sourdough", "Whipped butter", "₺110", "gluten, dairy"],
  ["Baklava", "Pistachio, syrup", "₺180", "gluten, nuts"],
  ["Black tea", "Tulip glass", "₺60", "none"],
] as const;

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
  const scrollHostRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reducedFrame === null || reducedFrame) return undefined;
    const viewport = scrollHostRef.current?.querySelector<HTMLElement>("[data-slot='scroll-area-viewport']");
    if (!viewport) return undefined;

    let raf = 0;
    let start = 0;
    const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
    const tick = (now: number) => {
      start ||= now;
      const range = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
      const t = Math.min(1, (now - start) / 900);
      viewport.scrollTop = ease(t) * range;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, 400);
    const stop = () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
    viewport.addEventListener("pointerdown", stop);
    viewport.addEventListener("wheel", stop, { passive: true });
    viewport.addEventListener("touchstart", stop, { passive: true });
    viewport.addEventListener("focus", stop);
    return () => {
      stop();
      viewport.removeEventListener("pointerdown", stop);
      viewport.removeEventListener("wheel", stop);
      viewport.removeEventListener("touchstart", stop);
      viewport.removeEventListener("focus", stop);
    };
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="h-full w-full">
      {reducedFrame !== null && (
        <Stage>
          <div className="menu-scroll-demo flex h-full flex-col overflow-hidden bg-white px-[10px] py-[7px] text-ink">
            <style>{`.menu-scroll-demo [data-slot="scroll-area-scrollbar"] { opacity: 0.9; } .menu-scroll-demo [data-slot="scroll-area-viewport"] { --fade-size: 0.4rem; }`}</style>
            <header className="border-b border-rail pb-[5px]">
              <div className="flex items-baseline justify-between gap-[8px]">
                <h2 className="display text-[18px] leading-none">Today’s menu</h2>
                <p className="whitespace-nowrap font-mono text-[9px] font-semibold uppercase tracking-[0.04em] text-steel">12:00-23:00</p>
              </div>
              <p className="mt-[3px] text-[9.5px] leading-[1.2] text-steel">Kitchen and bar · 000 000 0000</p>
            </header>
            <div ref={scrollHostRef} className="h-[96px]">
              <ScrollArea className="h-full" overscrollContain scrollFade scrollbarGutter>
                <ol className="pr-[3px]">
                  {dishes.map(([name, detail, price, allergens], index) => (
                    <li className={`h-[48px] py-[3px] ${index === 0 ? "" : "border-t border-rail/70"}`} key={name}>
                      <div className="flex items-baseline justify-between gap-[10px]">
                        <h3 className="min-w-0 text-[12.5px] font-semibold leading-[1.15]">{name}</h3>
                        <span className="shrink-0 text-[12px] font-semibold tabular-nums">{price}</span>
                      </div>
                      <p className="mt-[2px] text-[10px] leading-[1.2] text-steel">{detail}</p>
                      <p className="mt-[1px] text-[8.5px] leading-[1.2] text-steel">Allergens: {allergens}</p>
                    </li>
                  ))}
                </ol>
              </ScrollArea>
            </div>
          </div>
        </Stage>
      )}
    </div>
  );
}
