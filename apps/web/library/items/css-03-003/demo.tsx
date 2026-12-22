"use client";

import LightOpenSign from "./component";

export default function Demo() {
  return (
    <div className="@container neon-demo relative h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .neon-demo .shop-window { background: var(--color-steel); }
        .neon-demo .board { fill: var(--color-ink); stroke: rgb(255 255 255 / .08); }
        .neon-demo .stand circle { fill: var(--color-rail); }
        .neon-demo .electrode rect { fill: var(--color-ink); stroke: var(--color-steel); stroke-width: 1; }
        .neon-demo .neon-circuit.is-blue { --neon: #49c2ff; --neon-core: #eaf8ff; }
      `}</style>
      <div className="absolute inset-x-0 top-0 flex h-[55cqw] items-start justify-center px-[3.5cqw] pt-[3cqw]">
        <section className="shelf grid h-[50cqw] w-[91cqw] grid-cols-[55%_45%] overflow-hidden">
          <figure className="shop-window m-0 flex items-center justify-center border-r-[0.35cqw] border-rail p-[2.5cqw]">
            <LightOpenSign className="sign w-full" hours="11:30-15:00 17:30-23:45" time="19:40" />
          </figure>
          <div className="flex min-w-0 flex-col justify-center p-[2.8cqw]">
            <p className="font-mono text-[3.2cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
              Service time
            </p>
            <h2 className="display mt-[1.2cqw] text-[4.8cqw] leading-none">Friday, 19:40</h2>
            <ul className="mt-[2.2cqw] border-t-[0.25cqw] border-rail text-[3.35cqw] leading-tight">
              <li className="flex justify-between gap-[2cqw] border-b-[0.25cqw] border-rail py-[1.2cqw] font-semibold">
                <span>Lunch</span><span>11:30-15:00</span>
              </li>
              <li className="flex justify-between gap-[2cqw] border-b-[0.25cqw] border-rail py-[1.2cqw] font-semibold">
                <span>Dinner</span><span>17:30-23:45</span>
              </li>
              <li className="flex justify-between gap-[2cqw] border-b-[0.25cqw] border-rail py-[1.2cqw] text-steel">
                <span>Monday</span><span>Closed</span>
              </li>
            </ul>
            <p className="mt-[1.6cqw] text-[3.1cqw] leading-snug text-steel">Last orders 23:15.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
