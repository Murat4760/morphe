"use client";

import { useEffect, useRef, useState, type RefObject, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import InteractiveBook from "./component";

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

function Dish({ name, note, price }: { name: string; note?: string; price: string }) {
  return (
    <li className="flex items-baseline justify-between gap-[2cqw] border-b border-dashed border-neutral-200 pb-[0.6cqw]">
      <span className="min-w-0">
        <span className="block text-[2.9cqw] leading-snug text-neutral-800">{name}</span>
        {note && <span className="block text-[2.3cqw] leading-snug text-neutral-500">{note}</span>}
      </span>
      <span className="shrink-0 text-[2.9cqw] leading-snug text-neutral-800 tabular-nums">{price}</span>
    </li>
  );
}

function DishList({ children }: { children: ReactNode }) {
  return <ul className="flex flex-col gap-[1.1cqw]">{children}</ul>;
}

const pages = [
  {
    pageNumber: 1,
    title: "First courses",
    content: (
      <DishList>
        <Dish name="Lentil soup" note="crisp pitta, lemon" price="£7" />
        <Dish name="Beetroot" note="whipped feta, dill" price="£9" />
        <Dish name="Flatbread" note="hummus, chilli oil" price="£8" />
      </DishList>
    ),
    backContent: (
      <div className="flex h-full flex-col justify-center text-center">
        <p className="text-[3.4cqw] leading-relaxed text-neutral-600">
          Our bread is baked through the day in the wood oven. Ask for the day’s crust.
        </p>
      </div>
    ),
  },
  {
    pageNumber: 2,
    title: "From the oven",
    content: (
      <DishList>
        <Dish name="Lamb shoulder" note="smoked aubergine" price="£19" />
        <Dish name="Sea bass" note="fennel, lemon" price="£21" />
        <Dish name="Mushroom pizza" note="taleggio, thyme" price="£15" />
      </DishList>
    ),
    backContent: (
      <div className="flex h-full flex-col justify-center gap-[2cqw] text-center">
        <p className="text-[3.2cqw] leading-relaxed text-neutral-600">
          Tell us about allergies before you order. Dishes may contain nuts, gluten and dairy.
        </p>
        <p className="text-[2.8cqw] uppercase tracking-widest text-neutral-400">Kitchen notes</p>
      </div>
    ),
  },
  {
    pageNumber: 3,
    title: "Sweet and tea",
    content: (
      <DishList>
        <Dish name="Baklava" note="pistachio, clotted cream" price="£8" />
        <Dish name="Rice pudding" note="burnt honey" price="£6" />
        <Dish name="Turkish coffee" price="£3" />
      </DishList>
    ),
    backContent: (
      <div className="flex h-full flex-col justify-center gap-[1.6cqw] text-center">
        <p className="text-[3.4cqw] font-medium text-neutral-800">Find us</p>
        <p className="text-[3cqw] leading-relaxed text-neutral-600">
          0 Storybook Row<br />
          020 7946 0100<br />
          Tue–Sun · 12:00–15:00, 18:00–23:00
        </p>
      </div>
    ),
  },
  {
    pageNumber: 4,
    title: "Sunday lunch",
    content: (
      <DishList>
        <Dish name="Roast chicken" note="for two, with gravy" price="£34" />
        <Dish name="Celeriac roast" note="greens, jus" price="£17" />
        <Dish name="Bread basket" note="for the table" price="£5" />
      </DishList>
    ),
    backContent: (
      <div className="flex h-full flex-col justify-center gap-[1.6cqw] text-center">
        <p className="text-[3.4cqw] font-medium text-neutral-800">Bookings</p>
        <p className="text-[3cqw] leading-relaxed text-neutral-600">
          Parties of six or more,<br />
          call 020 7946 0100.
        </p>
      </div>
    ),
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedFrame === null) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;
    const timers = [
      window.setTimeout(() => {
        root.querySelector<HTMLElement>(".book-shell [data-book-open]")?.click();
      }, 500),
    ];
    if (reducedFrame === false) {
      [6000, 8000, 10000, 12000].forEach((at) =>
        timers.push(
          window.setTimeout(
            () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" })),
            at,
          ),
        ),
      );
    }
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedFrame, size.w]);

  const width = Math.round(size.w * 0.36);
  const height = Math.min(Math.round(width * 1.45), Math.round(size.h * 0.64));

  return (
    <div ref={rootRef} className="book-demo h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .book-demo { container-type: inline-size; }
        .book-shell {
          width: 100% !important;
          height: 100% !important;
          align-items: flex-start !important;
          padding-top: 4cqw !important;
        }
        .book-shell .p-8 { padding: 2.6cqw !important; }
        .book-shell .backface-hidden { overflow: hidden !important; }
        .book-shell .mb-1 { margin-bottom: 0.5cqw !important; }
        .book-shell .mb-2 { margin-bottom: 1cqw !important; }
        .book-shell .mb-3 { margin-bottom: 1.5cqw !important; }
        .book-shell .mb-4 { margin-bottom: 1.5cqw !important; }
        .book-shell .mb-6 { margin-bottom: 2cqw !important; }
        .book-shell .mt-4 { margin-top: 2cqw !important; }
        .book-shell .pt-1 { padding-top: 0.5cqw !important; }
        .book-shell .bottom-4 { bottom: 2cqw !important; }
        .book-shell .left-3 { left: 1.5cqw !important; }
        .book-shell .right-3 { right: 1.5cqw !important; }
        .book-shell .text-xs { font-size: 2.6cqw !important; }
        .book-shell .text-sm { font-size: 3.4cqw !important; }
        .book-shell .text-xl { font-size: 4.4cqw !important; }
        .book-shell .text-2xl { font-size: 5.2cqw !important; }
        .book-shell .text-\\[8px\\] { font-size: 2.3cqw !important; }
        .book-shell .w-8 { width: 4cqw !important; }
        .book-shell .w-4 { width: 2cqw !important; }
        .book-shell > .top-8 {
          top: 2.5cqw !important;
          right: 2.5cqw !important;
          padding: 1.4cqw !important;
        }
        .book-shell > .top-8 svg {
          width: 4.6cqw !important;
          height: 4.6cqw !important;
        }
        .book-shell > .bottom-4 {
          bottom: auto !important;
          top: 1.5cqw !important;
          font-size: 3cqw !important;
        }
      `}</style>
      {size.w > 0 && (
        <MotionConfig reducedMotion="user">
          <InteractiveBook
            className="book-shell"
            coverImage="/library/samples/07.webp"
            bookTitle="Winter menu"
            bookAuthor="Our kitchen"
            pages={pages}
            width={width}
            height={height}
          />
        </MotionConfig>
      )}
    </div>
  );
}
