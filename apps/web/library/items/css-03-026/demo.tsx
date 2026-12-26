"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import TileFlipGrid, { type TileFlipGridElement } from "./component";

const stageWidth = 520;
const stageHeight = 390;

const dishes = [
  { key: "meze", kind: "savoury", name: "Meze table", price: "£14", src: "/library/samples/01.webp", alt: "Shared meze plates with bread and salad" },
  { key: "fish", kind: "savoury", name: "Baked fish", price: "£21", src: "/library/samples/02.webp", alt: "Baked fish with lemon and tomato" },
  { key: "kebab", kind: "savoury", name: "Charred kebab", price: "£18", src: "/library/samples/03.webp", alt: "Charred kebab with potatoes and peppers" },
  { key: "baklava", kind: "sweet", name: "Pistachio baklava", price: "£8", src: "/library/samples/04.webp", alt: "Two pieces of pistachio baklava" },
  { key: "salad", kind: "savoury", name: "Garden bowl", price: "£12", src: "/library/samples/08.webp", alt: "Vegetable bowl with avocado, chickpeas and tomatoes" },
  { key: "steak", kind: "savoury", name: "Pepper steak", price: "£26", src: "/library/samples/12.webp", alt: "Sliced steak with asparagus and carrots" },
];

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
  const [grid, setGrid] = useState<TileFlipGridElement | null>(null);
  const onReady = useCallback((next: TileFlipGridElement) => setGrid(next), []);

  useEffect(() => {
    const root = rootRef.current;
    if (!grid || !root) return undefined;
    const chips = Array.from(root.querySelectorAll<HTMLButtonElement>(".tf-demo-chip"));
    const status = root.querySelector<HTMLElement>("[data-filter-status]");
    const cards = Array.from(grid.querySelectorAll<HTMLElement>(".tf-face .dish")).map((card) => card.cloneNode(true) as HTMLElement);
    if (!cards.length) return undefined;
    let stopped = false;
    const timers: number[] = [];

    const select = (chip: HTMLButtonElement) => {
      if (chip.getAttribute("aria-pressed") === "true") return;
      chips.forEach((item) => item.setAttribute("aria-pressed", item === chip ? "true" : "false"));
      const kind = chip.dataset.kind ?? "all";
      const list = cards
        .filter((card) => kind === "all" || card.dataset.kind === kind)
        .map((card) => card.cloneNode(true) as HTMLElement);
      grid.tileFlip?.(list, chip);
      if (status) {
        const label = kind === "all" ? "dishes" : kind === "sweet" ? "sweet dishes" : "savoury dishes";
        status.textContent = `Showing ${list.length} ${label}.`;
      }
    };

    const listeners = chips.map((chip) => {
      const listener = () => select(chip);
      chip.addEventListener("click", listener);
      return [chip, listener] as const;
    });
    const stop = () => {
      stopped = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
    const standaloneReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches && !root.closest("[data-preview-item]");
    if (!standaloneReduced) {
      timers.push(window.setTimeout(() => {
        if (!stopped) select(chips.find((chip) => chip.dataset.kind === "savoury") ?? chips[0]);
      }, 760));
    }
    root.addEventListener("pointerdown", stop, true);
    root.addEventListener("keydown", stop, true);

    return () => {
      stop();
      root.removeEventListener("pointerdown", stop, true);
      root.removeEventListener("keydown", stop, true);
      listeners.forEach(([chip, listener]) => chip.removeEventListener("click", listener));
      grid.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    };
  }, [grid]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          .tile-flip-demo { box-sizing: border-box; height: 100%; padding: 8px 12px 0; background: var(--color-paper); color: var(--color-ink); }
          .tile-flip-demo * { box-sizing: border-box; }
          .tf-demo-head { display: flex; align-items: baseline; justify-content: space-between; height: 20px; margin-bottom: 4px; }
          .tf-demo-head h2 { margin: 0; font: 700 18px/1.1 var(--font-sans); letter-spacing: -0.01em; }
          .tf-demo-head p { margin: 0; font: 600 11px/1 var(--font-mono); color: var(--color-steel); }
          .tf-demo-chips { display: flex; gap: 6px; height: 30px; margin-bottom: 6px; }
          .tf-demo-chip { min-height: 30px; padding: 0 10px; border: 1px solid var(--color-rail); border-radius: 999px; background: var(--color-white); color: var(--color-ink); font: 650 12px/1 var(--font-sans); cursor: pointer; }
          .tf-demo-chip span { color: var(--color-steel); font-weight: 550; }
          .tf-demo-chip[aria-pressed="true"] { border-color: var(--color-ink); background: var(--color-ink); color: var(--color-paper); }
          .tf-demo-chip[aria-pressed="true"] span { color: inherit; opacity: .72; }
          .tile-flip-demo .tile-flip { --tf-min: 220px; --tf-gap: 7px; --tf-turn: 680ms; height: 188px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .tile-flip-demo .tf-face { overflow: hidden; border: 1px solid var(--color-rail); border-radius: 8px; background: var(--color-white); }
          .tile-flip-demo .tf-face.tf-empty { border-style: dashed; background: repeating-linear-gradient(-45deg, var(--color-rail) 0 1px, transparent 1px 8px), var(--color-paper); }
          .dish { display: grid; grid-template-columns: 72px minmax(0, 1fr); width: 100%; height: 100%; }
          .dish img { display: block; width: 72px; height: 100%; object-fit: cover; }
          .dish-copy { display: flex; min-width: 0; flex-direction: column; justify-content: center; gap: 2px; padding: 5px 7px; }
          .dish-copy small { overflow: hidden; color: var(--color-steel); font: 650 10px/1 var(--font-mono); letter-spacing: .04em; text-transform: uppercase; text-overflow: ellipsis; white-space: nowrap; }
          .dish-copy strong { overflow: hidden; font: 750 17px/1.02 var(--font-sans); letter-spacing: -0.015em; text-overflow: ellipsis; white-space: nowrap; }
          .dish-copy span { font: 700 12px/1 var(--font-sans); font-variant-numeric: tabular-nums; }
          .tf-demo-status { height: 16px; margin: 4px 0 0; font: 600 11px/1.2 var(--font-sans); color: var(--color-steel); }
        `}</style>
        <div className="tile-flip-demo">
          <header className="tf-demo-head">
            <h2>Tonight’s dishes</h2>
            <p>Served from 18:00</p>
          </header>
          <div className="tf-demo-chips" role="group" aria-label="Filter dishes">
            <button type="button" className="tf-demo-chip" aria-pressed="true" data-kind="all">All <span>6</span></button>
            <button type="button" className="tf-demo-chip" aria-pressed="false" data-kind="savoury">Savoury <span>5</span></button>
            <button type="button" className="tf-demo-chip" aria-pressed="false" data-kind="sweet">Sweet <span>1</span></button>
          </div>
          <TileFlipGrid ariaLabel="Dishes" onReady={onReady}>
            {dishes.map((dish) => (
              <li className="tf-tile" key={dish.key}>
                <div className="tf-card">
                  <div className="tf-face">
                    <article className="dish" data-key={dish.key} data-kind={dish.kind}>
                      <img src={dish.src} alt={dish.alt} width={1200} height={900} draggable={false} />
                      <div className="dish-copy">
                        <small>{dish.kind}</small>
                        <strong>{dish.name}</strong>
                        <span>{dish.price}</span>
                      </div>
                    </article>
                  </div>
                </div>
              </li>
            ))}
          </TileFlipGrid>
          <p className="tf-demo-status" role="status" data-filter-status>Showing 6 dishes.</p>
        </div>
      </Stage>
    </div>
  );
}
