"use client";

import MenuFreshnessLine from "./component";

const now = "2026-12-25T12:05:00";
const todayCheck = "2026-12-25T09:40:00";
const oldCheck = "2026-12-13T09:40:00";

const dishes = [
  ["Leek and potato soup", "£7"],
  ["Baked fish, lemon and tomato", "£16"],
  ["Almond cake with cream", "£6"],
];

export default function Demo() {
  return (
    <div
      className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2%] text-ink"
      style={{ boxSizing: "border-box", paddingBottom: "18%" }}
    >
      <div className="shelf w-[94cqw] p-[2.2cqw]">
        <div className="flex items-baseline justify-between gap-[2cqw] border-b border-rail pb-[1cqw]">
          <h2 className="display text-[6.2cqw] leading-none">Lunch menu</h2>
          <p className="shrink-0 text-[3.4cqw] font-semibold text-steel">12:00–15:00</p>
        </div>

        <div className="mt-[1.1cqw] text-[4.15cqw]">
          <MenuFreshnessLine checkedAt={todayCheck} now={now} staleAfterHours={72} />
        </div>

        <div className="mt-[1.2cqw] grid gap-[0.8cqw]">
          {dishes.map(([name, price]) => (
            <div className="flex items-baseline justify-between gap-[2cqw] text-[4.15cqw] leading-tight" key={name}>
              <span className="min-w-0 font-semibold">{name}</span>
              <span className="shrink-0 font-bold tabular-nums">{price}</span>
            </div>
          ))}
        </div>

        <div className="mt-[1.5cqw] border-t border-rail pt-[1.1cqw]">
          <p className="text-[3.35cqw] font-extrabold uppercase tracking-[0.04em] text-steel">Older printed copy</p>
          <div className="mt-[0.45cqw] text-[3.75cqw]">
            <MenuFreshnessLine checkedAt={oldCheck} now={now} staleAfterHours={72} />
          </div>
        </div>
      </div>
    </div>
  );
}
