"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import ArrowIndentMenu from "./component";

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

function Stage({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => {
      const scale = el.clientWidth / width;
      setZoom(scale);
      el.style.height = `${height * scale}px`;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width, height]);

  return (
    <div ref={ref} className="relative w-full overflow-hidden">
      <div style={{ zoom, width: `${width}px`, height: `${height}px`, margin: "0 auto" }}>
        {children}
      </div>
    </div>
  );
}

const menuItems = [
  { label: "Menu", href: "#menu" },
  { label: "Hours", href: "#hours" },
  { label: "Events", href: "#events" },
];

const shownActiveIndex = (reduced: boolean | null, activeIndex: number) =>
  reduced === true ? 1 : activeIndex;

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => setActiveIndex(1), 300);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div
      ref={rootRef}
      className="@container h-full w-full overflow-hidden bg-paper text-ink"
      onClickCapture={(event) => {
        if ((event.target as HTMLElement).closest("a")) event.preventDefault();
      }}
    >
      <div className="flex h-[55cqw] items-center justify-center px-[4cqw]">
        <div className="w-full max-w-full">
          <Stage width={280} height={150}>
            <div className="shelf mx-auto w-[260px] py-1.5">
              <ArrowIndentMenu activeIndex={shownActiveIndex(reduced, activeIndex)} menuItems={menuItems} />
            </div>
          </Stage>
        </div>
      </div>
    </div>
  );
}
