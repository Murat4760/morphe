"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import RecentlyViewedDishes, { useRecentlyViewedDishes, type RecentDish } from "./component";

const dishes: RecentDish[] = [
  { id: "fish", name: "Baked fish", price: "₺420", image: "/library/samples/02.webp" },
  { id: "pizza", name: "Wood-fired pizza", price: "₺360", image: "/library/samples/07.webp" },
  { id: "bread", name: "Bread loaf", price: "₺90", image: "/library/samples/09.webp" },
  { id: "meze", name: "Meze plate", price: "₺180", image: "/library/samples/11.webp" },
  { id: "soup", name: "Lentil soup", price: "₺120" },
];

const storageKey = "morphe-demo-recent-dishes-206";
const stageWidth = 640;
const stageHeight = 390;

function useStageZoom(frameRef: RefObject<HTMLDivElement | null>) {
  const [zoom, setZoom] = useState(1);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    const update = () => {
      const rect = frame.getBoundingClientRect();
      if (rect.width && rect.height) setZoom(Math.min(rect.width / stageWidth, rect.height / stageHeight));
    };
    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [frameRef]);

  return zoom;
}

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const zoom = useStageZoom(frameRef);
  const reduced = useStandaloneReducedMotion(rootRef);
  const interrupted = useRef(false);
  const [opened, setOpened] = useState("fish");
  const { ids, record, clear } = useRecentlyViewedDishes(storageKey, 5);

  const openDish = (id: string) => {
    interrupted.current = true;
    setOpened(id);
    record(id);
  };

  useEffect(() => {
    if (reduced !== false) return undefined;
    const sequence: Array<[number, string]> = [
      [140, "fish"],
      [650, "pizza"],
      [1160, "meze"],
    ];
    const timers = sequence.map(([delay, id]) =>
      window.setTimeout(() => {
        if (!interrupted.current) {
          setOpened(id);
          record(id);
        }
      }, delay),
    );
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [record, reduced]);

  const current = dishes.find((dish) => dish.id === opened) ?? dishes[0];

  return (
    <div
      ref={rootRef}
      className="@container h-full w-full overflow-hidden bg-paper pb-[56px] text-ink"
      style={{ containerType: "size" }}
      onPointerDownCapture={() => {
        interrupted.current = true;
      }}
      onKeyDownCapture={() => {
        interrupted.current = true;
      }}
    >
      <div ref={frameRef} className="flex h-full items-center justify-center">
        <div
          className="@container flex flex-none items-center justify-center"
          style={{ width: stageWidth, height: stageHeight, zoom }}
        >
          <section className="shelf w-[94cqw] p-[2.2cqw] text-[clamp(10px,3.55cqw,22px)]" aria-label="Menu demo">
            <div className="mb-[1.4cqw] flex items-end justify-between gap-[2cqw]">
              <div className="min-w-0">
                <h1 className="display m-0 text-[5.4cqw] leading-none">Seasonal menu</h1>
                <p className="m-0 mt-[0.7cqw] text-[2.8cqw] font-semibold leading-none text-steel">
                  Open a dish to keep it here.
                </p>
              </div>
              <p className="m-0 shrink-0 text-[2.8cqw] font-bold leading-none text-steel">12:00-22:00</p>
            </div>

            <RecentlyViewedDishes dishes={dishes} ids={ids} onOpen={openDish} onClear={clear} />

            <div className="mt-[1.5cqw] border-t border-rail pt-[1.5cqw]">
              <div className="grid grid-cols-3 gap-[1cqw]" aria-label="Dishes">
                {dishes.slice(0, 3).map((dish) => (
                  <button
                    className="min-w-0 rounded-[1cqw] border px-[1cqw] py-[0.8cqw] text-left text-[3cqw] font-bold leading-[1.05] transition-colors duration-150 [touch-action:manipulation]"
                    style={{
                      minHeight: "max(44px, 8.8cqw)",
                      borderColor: opened === dish.id ? "var(--color-ink)" : "var(--color-rail)",
                      background: opened === dish.id ? "var(--color-ink)" : "var(--color-white)",
                      color: opened === dish.id ? "var(--color-paper)" : "var(--color-ink)",
                    }}
                    key={dish.id}
                    type="button"
                    onClick={() => openDish(dish.id)}
                  >
                    <span className="block truncate">{dish.name}</span>
                    <span className="mt-[0.45cqw] block text-[2.55cqw] font-semibold opacity-75">{dish.price}</span>
                  </button>
                ))}
              </div>
              <p className="m-0 mt-[1.1cqw] truncate text-[2.75cqw] font-semibold leading-[1.1] text-steel">
                Now open: <span className="text-ink">{current.name}</span>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
