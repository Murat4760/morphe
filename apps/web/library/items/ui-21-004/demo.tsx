"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { FisheyeGrid } from "./component";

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

const dishes = [
  { name: "Mezze table", src: "/library/samples/01.webp" },
  { name: "Baked fish", src: "/library/samples/02.webp" },
  { name: "Adana kebab", src: "/library/samples/03.webp" },
  { name: "Pistachio baklava", src: "/library/samples/04.webp" },
  { name: "Tea", src: "/library/samples/05.webp" },
  { name: "Dining room", src: "/library/samples/06.webp" },
  { name: "Wood-fired pizza", src: "/library/samples/07.webp" },
  { name: "Salad bowl", src: "/library/samples/08.webp" },
  { name: "Sourdough", src: "/library/samples/09.webp" },
  { name: "Cocktails", src: "/library/samples/10.webp" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const wallBoxRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState("Dish wall");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const measure = () => setWidth(root.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const wall = wallBoxRef.current?.querySelector<HTMLElement>(".fd-fg");
    if (!wall) return undefined;
    let step = 0;
    let timer = 0;
    const emit = () => {
      const drift = step / 7;
      wall.dispatchEvent(new WheelEvent("wheel", {
        bubbles: false,
        cancelable: true,
        deltaX: 8 + Math.sin(drift) * 4,
        deltaY: 4 + Math.cos(drift * 0.8) * 3,
      }));
      step += 1;
      if (step < 64) timer = window.setTimeout(emit, 34);
    };
    timer = window.setTimeout(emit, 260);
    return () => window.clearTimeout(timer);
  }, [reducedFrame, width]);

  const tile = width ? Math.max(42, Math.round(width * 0.19)) : 60;
  const gap = width ? Math.max(4, Math.round(width * 0.014)) : 5;
  const lensRadius = width ? Math.max(70, Math.round(width * 0.3)) : 90;

  return (
    <div ref={rootRef} className="tile-wall-demo @container relative h-full w-full overflow-hidden bg-paper text-ink">
      <ul className="sr-only">
        {dishes.map((dish) => <li key={dish.name}>{dish.name}</li>)}
      </ul>
      <div
        ref={wallBoxRef}
        className="absolute bottom-[max(56px,9cqw)] left-[4cqw] top-[4cqw] w-[92cqw]"
      >
        {width ? (
          <FisheyeGrid
            className="h-full w-full rounded-[3cqw]"
            count={dishes.length}
            gap={gap}
            label="Dish wall"
            lens={0.5}
            lensRadius={lensRadius}
            onSelect={(index) => setSelected(dishes[index]?.name ?? "Dish wall")}
            renderTile={(index) => (
              <img
                alt=""
                className="h-full w-full object-cover"
                draggable={false}
                height={900}
                src={dishes[index].src}
                width={1200}
              />
            )}
            tile={tile}
          />
        ) : null}
        <p
          aria-live="polite"
          className="pointer-events-none absolute left-[2.5cqw] top-[2.5cqw] z-[120] max-w-[70cqw] truncate rounded-[1.4cqw] bg-paper/95 px-[2.2cqw] py-[1.1cqw] text-[3.8cqw] font-semibold leading-none text-ink shadow-sm"
        >
          {selected}
        </p>
      </div>
    </div>
  );
}
