"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import BasketSummaryBar, { type BasketLine } from "./component";

type MenuItem = Omit<BasketLine, "quantity">;

const menu: MenuItem[] = [
  { id: "beans", name: "White beans on toast", price: 8.5 },
  { id: "salad", name: "Chopped herb salad", price: 7 },
  { id: "tea", name: "Pot of tea", price: 4.5 },
];

const firstLines: BasketLine[] = [
  { ...menu[0], quantity: 1 },
  { ...menu[1], quantity: 1 },
];

const money = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 2,
});

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [lines, setLines] = useState(firstLines);
  const [open, setOpen] = useState(true);
  const userChanged = useRef(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!userChanged.current) {
        setLines((current) =>
          current.map((line) =>
            line.id === "beans" ? { ...line, quantity: line.quantity + 1 } : line,
          ),
        );
      }
    }, 760);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const changeLines = (nextLines: BasketLine[]) => {
    userChanged.current = true;
    setLines(nextLines);
  };

  const addLine = (item: MenuItem) => {
    userChanged.current = true;
    setLines((current) => {
      const existing = current.find((line) => line.id === item.id);
      if (existing) {
        return current.map((line) =>
          line.id === item.id ? { ...line, quantity: line.quantity + 1 } : line,
        );
      }
      return [...current, { ...item, quantity: 1 }];
    });
  };

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="box-border h-full w-full px-[2%] pt-[2%] pb-[21%]">
        <BasketSummaryBar lines={lines} onChange={changeLines} currency="GBP" locale="en-GB" open={open} onOpenChange={setOpen}>
          <div className="flex h-full flex-col gap-[1cqw]">
            <div className="flex items-end justify-between gap-[2cqw] border-b border-rail pb-[0.8cqw]">
              <div className="min-w-0">
                <p className="font-mono text-[2.5cqw] font-semibold uppercase tracking-[0.08em] text-steel">
                  Lunch menu
                </p>
                <p className="mt-[0.2cqw] text-[2.65cqw] font-semibold leading-none">
                  12:00–16:00 · 000 000 0000
                </p>
              </div>
              <p className="shrink-0 text-[2.45cqw] font-semibold leading-none text-steel">
                Ask about allergens
              </p>
            </div>
            {!open && menu.map((item) => (
              <div key={item.id} className="flex min-h-[34px] items-center justify-between gap-[1.4cqw] border-b border-rail pb-[0.8cqw]">
                <div className="min-w-0">
                  <p className="truncate text-[3.1cqw] font-bold leading-tight">{item.name}</p>
                  <p className="text-[2.65cqw] font-semibold leading-tight text-steel">{money.format(item.price)}</p>
                </div>
                <button
                  type="button"
                  className="min-h-[34px] shrink-0 rounded-[0.8cqw] border border-ink px-[1.4cqw] text-[2.75cqw] font-bold leading-none transition-colors duration-150 hover:bg-ink hover:text-paper"
                  onClick={() => addLine(item)}
                >
                  Add
                </button>
              </div>
            ))}
          </div>
        </BasketSummaryBar>
      </div>
    </div>
  );
}
