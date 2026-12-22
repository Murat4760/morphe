"use client";

import { NoiseField } from "./component";

const dishes = [
  ["Baked hake", "lemon, tomato, capers", "£19"],
  ["Celeriac pie", "mushroom, thyme, cream", "£16"],
  ["Rice pudding", "plum, toasted almond", "£8"],
];

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <NoiseField
        variant="marble"
        mask="center"
        maskSize={0.52}
        scale={1.7}
        warp={2.1}
        detail={5}
        contrast={0.85}
        coverage={-0.08}
        intensity={0.38}
        bands={7}
        flow={0.55}
        stillTime={12}
        color="#5c666b"
        highlight="#f2c200"
        background="#eef0ec"
        className="absolute inset-0 h-full w-full"
      />
      <div className="absolute inset-0 flex items-center justify-center px-[5cqw] pb-[20cqw] pt-[2cqw]">
        <section className="shelf w-[72cqw] p-[2.5cqw]" aria-label="Tonight's menu">
          <div className="flex items-end justify-between gap-[4cqw] border-b border-rail pb-[1.2cqw]">
            <div>
              <p className="font-mono text-[3.2cqw] font-semibold uppercase leading-none tracking-[0.08em] text-steel">Tonight</p>
              <h2 className="display mt-[0.8cqw] text-[6cqw] leading-none">Menu</h2>
            </div>
            <p className="text-[3.5cqw] leading-none text-steel">18:00 to 22:00</p>
          </div>
          <ul className="mt-[1.2cqw] space-y-[1cqw]">
            {dishes.map(([name, detail, price]) => (
              <li key={name} className="flex items-baseline justify-between gap-[3cqw]">
                <div className="min-w-0">
                  <p className="text-[3.8cqw] font-semibold leading-tight">{name}</p>
                  <p className="text-[3.3cqw] leading-tight text-steel">{detail}</p>
                </div>
                <p className="shrink-0 text-[3.7cqw] font-semibold tabular-nums">{price}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
