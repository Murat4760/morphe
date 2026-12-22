"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  CutoutCard,
  CutoutCardAction,
  CutoutCardImage,
  CutoutCardInsetLabel,
  CutoutCardMedia,
  CutoutCardOverlay,
  cutoutCardSurfaceClassName,
  CutoutCorner,
} from "./component";

const stageWidth = 270;
const stageHeight = 155;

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
      <div className="mx-auto pt-2" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        <div className="flex justify-center">{children}</div>
      </div>
    </div>
  );
}

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const show = window.setTimeout(() => setHovered(true), 350);
    const reset = window.setTimeout(() => setHovered(false), 4300);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(reset);
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <CutoutCard
          className={`${cutoutCardSurfaceClassName} w-[230px]`}
          hovered={hovered}
          onHoveredChange={setHovered}
        >
          <CutoutCardMedia className="h-[138px]">
            <CutoutCardImage alt="Baked fish with lemon and tomato" src="/library/samples/02.webp" />
            <CutoutCardOverlay />
            <CutoutCardInsetLabel className="bottom-0 left-0 rounded-tr-[14px] bg-card px-3 py-2">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Tonight</span>
              <span className="block text-[13px] font-semibold leading-tight">Baked fish · £18</span>
              <CutoutCorner className="absolute -right-[31px] -bottom-px rotate-90 text-card" />
              <CutoutCorner className="absolute -top-[31px] -left-px rotate-90 text-card" />
            </CutoutCardInsetLabel>
          </CutoutCardMedia>
          <CutoutCardAction className="right-2 bottom-2">
            <button className="min-h-11 rounded-full bg-ink px-3 text-[12px] font-semibold text-paper shadow-md transition-transform duration-150 active:scale-[0.97]" type="button">
              See dish
            </button>
          </CutoutCardAction>
        </CutoutCard>
      </Stage>
    </div>
  );
}
