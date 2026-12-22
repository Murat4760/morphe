"use client";

import { Eclipse } from "./component";

export default function Demo() {
  return (
    <div className="@container dark relative h-full w-full overflow-hidden bg-ink text-paper">
      <Eclipse
        center={[0.7, 0.55]}
        className="absolute inset-0"
        corona={0.65}
        light={320}
        pulse={0.8}
        size={0.25}
        speed={1.2}
        rimColor="#eef0ec"
        skyColor="#14181a"
        stillTime={5}
      />
      <div className="absolute inset-x-[5cqw] top-[5cqw]">
        <div className="shelf max-w-[48cqw] p-[3cqw] text-ink">
          <p className="font-mono text-[4.2cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            Night service
          </p>
          <p className="display mt-[1.5cqw] text-[5.2cqw] leading-none">
            Dinner tonight
          </p>
          <p className="mt-[1.5cqw] text-[4.2cqw] leading-tight text-steel">
            6 pm to 11 pm, Tuesday to Saturday
          </p>
        </div>
      </div>
    </div>
  );
}
