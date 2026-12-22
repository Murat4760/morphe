"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import MenuFilterChips from "./component";

const stageWidth = 560;
const stageHeight = 308;

const tags = [
  { value: "vegan", label: "Vegan" },
  { value: "spicy", label: "Spicy" },
  { value: "rice", label: "Rice" },
] as const;

const dishes = [
  { name: "Celeriac soup", price: "£7", tags: ["vegan"] },
  { name: "Herb rice salad", price: "£9", tags: ["vegan", "rice"] },
  { name: "Wood-fired chicken", price: "£16", tags: ["rice"] },
  { name: "Spicy lamb flatbread", price: "£15", tags: ["spicy"] },
] as const;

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
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [selected, setSelected] = useState<readonly string[]>([]);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const steps: Array<[number, string[]]> = [
      [500, ["vegan"]],
      [2400, ["vegan", "spicy"]],
      [4300, []],
      [5700, ["rice"]],
    ];
    timersRef.current = steps.map(([delay, value]) =>
      window.setTimeout(() => setSelected(value), delay),
    );
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);

  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDown={stopDemo} onPointerDown={stopDemo}>
      <Stage>
        <MenuFilterChips
          tags={tags}
          dishes={dishes}
          selected={selected}
          onSelectedChange={setSelected}
        />
      </Stage>
    </div>
  );
}
