"use client";

import { flushSync } from "react-dom";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./style.css";

type SortKey = "menu" | "price";

type MenuRow = {
  id: string;
  name: string;
  note: string;
  price: number;
};

type ReorderHelper = {
  flip: (list: HTMLOListElement, change: () => void) => void;
  roll: (el: HTMLElement, text: string, dir?: number) => void;
};

const currency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 2,
});

export function PriceSortMotion({ rows }: { rows: MenuRow[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const helperRef = useRef<ReorderHelper | null>(null);
  const [helperReady, setHelperReady] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("menu");

  useEffect(() => {
    let active = true;
    import("./reorder.js")
      .then(() => {
        if (!active) return;
        const reorder = (window as Window & { reorder?: ReorderHelper }).reorder;
        if (!reorder) return;
        helperRef.current = reorder;
        setHelperReady(true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const applySort = (nextKey: SortKey) => {
    if (nextKey === sortKey) return;
    const list = listRef.current;
    const helper = helperRef.current;
    if (!list || !helper) {
      setSortKey(nextKey);
      return;
    }

    const change = () => {
      flushSync(() => setSortKey(nextKey));
      const priceRows = [...rows].sort((a, b) => a.price - b.price || rows.indexOf(a) - rows.indexOf(b));
      const menuRows = rows;
      const ordered = nextKey === "price" ? priceRows : menuRows;
      for (const row of ordered) {
        const item = list.querySelector<HTMLElement>(`[data-menu-id="${row.id}"]`);
        if (item) list.append(item);
      }
      for (const item of list.querySelectorAll<HTMLElement>("[data-menu-id]")) {
        const source = rows.find((row) => row.id === item.dataset.menuId);
        const price = item.querySelector<HTMLElement>("[data-price]");
        if (source && price) helper.roll(price, currency.format(source.price), nextKey === "price" ? 1 : -1);
      }
    };
    helper.flip(list, change);
  };

  const orderedRows = sortKey === "price" ? [...rows].sort((a, b) => a.price - b.price || rows.indexOf(a) - rows.indexOf(b)) : rows;

  return (
    <section className="w-full" aria-labelledby="price-sort-heading" data-price-sort data-helper={helperReady ? "true" : "false"}>
      <div className="flex flex-wrap items-end justify-between gap-2 px-1 pb-1">
        <div>
          <h3 id="price-sort-heading" className="text-[14px] font-bold leading-none text-ink">Small plates</h3>
        </div>
        <div className="flex rounded-full border border-rail bg-paper p-[2px]" role="group" aria-label="Sort small plates">
          {(["menu", "price"] as const).map((key) => (
            <button
              aria-pressed={sortKey === key}
              className={`min-h-[28px] rounded-full px-3 text-[12px] font-bold transition-colors ${
                sortKey === key ? "bg-ink text-paper" : "text-ink hover:bg-rail/45"
              }`}
              data-sort={key}
              key={key}
              onClick={() => applySort(key)}
              type="button"
            >
              {key === "menu" ? "Menu order" : "Low price"}
            </button>
          ))}
        </div>
      </div>
      <ol
        aria-live="polite"
        className="reorder m-0 flex list-none flex-col gap-[4px] p-0"
        ref={listRef}
        style={
          {
            "--dur-base": "1300ms",
            "--ease-out": "cubic-bezier(.16,1,.3,1)",
            "--ease-in": "cubic-bezier(.5,0,.75,0)",
            "--reorder-bg": "#ffffff",
            "--reorder-edge": "rgb(31 36 33 / .12)",
            "--reorder-shadow": "rgb(31 36 33 / .24)",
          } as CSSProperties
        }
      >
        {orderedRows.map((row) => (
          <li
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 rounded-[9px] px-[9px] py-[5px]"
            data-menu-id={row.id}
            key={row.id}
          >
            <span className="min-w-0 truncate text-[14px] leading-none text-ink">
              <strong className="font-bold">{row.name}</strong>
              <span className="text-[11px] text-steel"> · {row.note}</span>
            </span>
            <span className="roll justify-self-end text-[14px] font-extrabold leading-none tabular-nums text-ink" data-price>
              {currency.format(row.price)}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
