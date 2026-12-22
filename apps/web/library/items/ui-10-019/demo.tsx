"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { EdgeBlur } from "./component";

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

function useWidth(ref: RefObject<HTMLDivElement | null>) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

const dishes = [
  {
    src: "/library/samples/01.webp",
    alt: "Shared mezze, bread and salad on a restaurant table",
    name: "Shared mezze",
    detail: "warm bread and salad",
    price: "£14",
  },
  {
    src: "/library/samples/02.webp",
    alt: "Baked fish with lemon, tomato and onion",
    name: "Baked fish",
    detail: "lemon and tomato",
    price: "£22",
  },
  {
    src: "/library/samples/03.webp",
    alt: "Adana kebab with rice, pepper and flatbread",
    name: "Adana kebab",
    detail: "rice and grilled pepper",
    price: "£19",
  },
  {
    src: "/library/samples/07.webp",
    alt: "Pizza baking in front of a wood fire",
    name: "Wood-fired pizza",
    detail: "tomato and basil",
    price: "£16",
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const width = useWidth(rootRef);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;

    let raf = 0;
    let stopped = false;
    const stop = () => {
      stopped = true;
      cancelAnimationFrame(raf);
    };
    const tick = (now: number, start: number) => {
      if (stopped) return;
      const distance = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      const t = Math.min(1, (now - start) / 3600);
      const eased = t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
      scroller.scrollTop = distance * eased;
      if (t < 1) raf = requestAnimationFrame((next) => tick(next, start));
    };
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame((now) => tick(now, now));
    }, 350);

    scroller.addEventListener("pointerdown", stop);
    scroller.addEventListener("wheel", stop, { passive: true });
    scroller.addEventListener("touchstart", stop, { passive: true });
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      scroller.removeEventListener("pointerdown", stop);
      scroller.removeEventListener("wheel", stop);
      scroller.removeEventListener("touchstart", stop);
    };
  }, [reducedFrame]);

  const scale = width ? width / 280 : 1;

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-[3.5cqw] bottom-[20cqw] top-[2cqw] flex flex-col overflow-hidden rounded-[2cqw] border border-rail border-b-[0.8cqw] bg-white">
        <div className="border-b border-rail px-[2.6cqw] py-[1.6cqw]">
          <p className="font-mono text-[3.3cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">Tonight</p>
          <p className="mt-[0.8cqw] text-[4.3cqw] font-semibold leading-none">Seasonal plates</p>
        </div>
        <div className="relative min-h-0 flex-1">
          <div ref={scrollerRef} className="h-full overflow-y-auto px-[2.6cqw] pb-[2cqw] pt-[8.5cqw] [scrollbar-width:thin]">
            {dishes.map((dish) => (
              <article key={dish.name} className="flex items-center gap-[2cqw] border-b border-rail py-[1.8cqw] last:border-b-0">
                <img
                  src={dish.src}
                  alt={dish.alt}
                  width="160"
                  height="120"
                  className="h-[12cqw] w-[17cqw] shrink-0 rounded-[1.2cqw] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-[3.5cqw] font-semibold leading-tight">{dish.name}</h3>
                  <p className="truncate text-[2.9cqw] leading-snug text-steel">{dish.detail}</p>
                </div>
                <p className="font-mono text-[3.2cqw] font-semibold leading-none">{dish.price}</p>
              </article>
            ))}
          </div>
          <EdgeBlur position="top" height={22 * scale} />
        </div>
      </div>
    </div>
  );
}
