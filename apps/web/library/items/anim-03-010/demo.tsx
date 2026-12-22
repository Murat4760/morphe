"use client";

import type { CSSProperties } from "react";

import { ConveyorLoop } from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-[55cqw] w-full items-center justify-center px-[4cqw]">
        <section className="shelf w-[86cqw] p-[3.5cqw]" aria-labelledby="order-status-title">
          <div className="flex items-center justify-between gap-[3cqw]">
            <p className="font-mono text-[3.6cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
              Order status
            </p>
            <p className="font-mono text-[3.6cqw] leading-none text-steel">12:42</p>
          </div>
          <h2 id="order-status-title" className="display mt-[2.5cqw] text-[6cqw] leading-[1.1]">
            At the kitchen pass
          </h2>
          <p className="mt-[1.5cqw] text-[3.8cqw] leading-snug text-steel">
            Sea bass, herb potatoes, citrus salad
          </p>
          <div className="mt-[3cqw] flex items-center gap-[3cqw] border-t border-rail pt-[2.5cqw]">
            <ConveyorLoop
              trackLength={10}
              className="shrink-0 text-[5.8cqw]"
              style={{ "--duration": "3.6s" } as CSSProperties}
            />
            <p className="text-[4cqw] font-semibold leading-none">Preparing</p>
          </div>
          <p className="mt-[2.5cqw] text-[3.3cqw] leading-snug text-steel">
            About 6 minutes. Call 000 000 0000 to change your order.
          </p>
        </section>
      </div>
    </div>
  );
}
