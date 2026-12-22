"use client";

import { useEffect, useRef } from "react";
import { DirectionAwareTabs } from "./component";

type Pane = {
  id: number;
  label: string;
  title: string;
  note: string;
  img: string;
  alt: string;
};

const panes: Pane[] = [
  {
    id: 0,
    label: "Lunch",
    title: "Market salad",
    note: "Avocado, chickpeas, tahini",
    img: "/library/samples/08.webp",
    alt: "Salad bowl with avocado and chickpeas",
  },
  {
    id: 1,
    label: "Supper",
    title: "Baked fish",
    note: "Tomato, lemon and herbs",
    img: "/library/samples/02.webp",
    alt: "Baked fish with lemon and tomato",
  },
  {
    id: 2,
    label: "Drinks",
    title: "Amber spritz",
    note: "Orange, soda, lots of ice",
    img: "/library/samples/10.webp",
    alt: "Orange spritz at the bar",
  },
];

function PaneCard({ pane }: { pane: Pane }) {
  return (
    <div className="shelf mx-auto mt-[3cqw] flex w-full items-center gap-[3cqw] p-[3cqw] text-left">
      <img src={pane.img} alt={pane.alt} className="h-[16cqw] w-[16cqw] shrink-0 rounded-[1.5cqw] object-cover" />
      <div className="min-w-0">
        <p className="truncate text-[5cqw] font-semibold leading-tight text-ink">{pane.title}</p>
        <p className="mt-[0.8cqw] text-[4.4cqw] leading-snug text-steel">{pane.note}</p>
      </div>
    </div>
  );
}

export default function Demo() {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scope.current;
    if (!root) return undefined;
    const explicitPreviewPlay = root.closest("[data-preview-item]") !== null;
    if (!explicitPreviewPlay && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    let index = 0;
    let timer = 0;
    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
    };
    timer = window.setInterval(() => {
      index += 1;
      root.querySelectorAll("button")[index]?.click();
      if (index >= panes.length - 1) stop();
    }, 2200);

    root.addEventListener("pointerdown", stop);
    root.addEventListener("focusin", stop);
    return () => {
      stop();
      root.removeEventListener("pointerdown", stop);
      root.removeEventListener("focusin", stop);
    };
  }, []);

  return (
    <div ref={scope} className="@container relative h-full w-full overflow-hidden bg-paper">
      <div className="flex h-[55cqw] w-full items-center justify-center px-[4cqw]">
        <div className="w-full">
          <DirectionAwareTabs
            className="[&_button]:px-[4cqw] [&_button]:py-[2.2cqw] [&_button]:text-[4.6cqw] [&_button]:leading-none"
            tabs={panes.map((pane) => ({ id: pane.id, label: pane.label, content: <PaneCard pane={pane} /> }))}
          />
        </div>
      </div>
    </div>
  );
}
