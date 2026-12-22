"use client";

import { Terminal } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[5%] pb-[22%] pt-[4%] text-ink">
      <section className="shelf w-[86cqw] p-[4cqw]">
        <div className="flex items-center gap-[4cqw]">
          <Terminal
            className="shrink-0 text-[9cqw] leading-none text-ink"
            style={{ "--duration": "1.7s" } as React.CSSProperties}
          />
          <div className="min-w-0">
            <p className="font-mono text-[4cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
              Kitchen ticket
            </p>
            <p className="display mt-[1.8cqw] whitespace-nowrap text-[5.8cqw] leading-none">
              Sending order…
            </p>
            <p className="mt-[1.8cqw] text-[4.3cqw] leading-snug text-steel">
              Table 6 · two sea bass
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
