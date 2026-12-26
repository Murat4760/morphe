"use client";

import PrintedTrayLiner from "./component";

const printItems = ["Flatbread", "Citrus salad", "Wood oven rice", "Baklava", "Chickpea bowl", "Iced tea"];

const menu = [
  ["Grilled flatbread", "£8"],
  ["Citrus salad", "£9"],
  ["Wood oven rice", "£12"],
  ["Baklava", "£6"],
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <PrintedTrayLiner items={printItems}>
        <div className="flex h-full w-full items-center justify-center p-[4cqw]">
          <section className="shelf w-[72cqw] p-[3cqw]" aria-labelledby="counter-menu-title">
            <p className="m-0 font-mono text-[2.8cqw] font-semibold uppercase tracking-[0.04em] text-steel">Today at the counter</p>
            <h2 id="counter-menu-title" className="display m-0 mt-[0.8cqw] text-[5.2cqw] leading-none text-ink">
              Simple plates
            </h2>
            <ul className="m-0 mt-[1.8cqw] grid gap-[0.8cqw] p-0">
              {menu.map(([dish, price]) => (
                <li key={dish} className="flex items-baseline justify-between gap-[2cqw] text-[4cqw] font-semibold leading-none">
                  <span>{dish}</span>
                  <span className="font-mono tabular-nums">{price}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </PrintedTrayLiner>
    </div>
  );
}
