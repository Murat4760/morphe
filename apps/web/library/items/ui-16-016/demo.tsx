"use client";

import { Loader } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[5%] pb-[20%] pt-[4%] text-ink">
      <section className="shelf w-[88cqw] p-[3.2cqw]">
        <div className="flex items-center gap-[4cqw]">
          <Loader
            bloom="low"
            className="shrink-0 text-ink"
            color="orange"
            label="Preparing the first course"
            size="md"
            variant="ring"
          />
          <div className="min-w-0">
            <p className="font-mono text-[5cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
              Kitchen
            </p>
            <p className="display mt-[1.8cqw] whitespace-nowrap text-[4.5cqw] leading-none">
              Firing the first course…
            </p>
            <p className="mt-[2cqw] text-[5cqw] leading-snug text-steel">
              Table 8 · dairy and gluten noted
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
