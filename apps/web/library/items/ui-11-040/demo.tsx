"use client";

import { SparklesText } from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-center justify-center px-[6cqw] pb-[16cqw]">
        <div className="max-w-full text-center">
          <p className="font-mono text-[4cqw] font-semibold uppercase leading-none tracking-[0.08em] text-steel">
            Winter table
          </p>
          <SparklesText
            sparklesCount={2}
            colors={{ first: "#f2c200", second: "#fff0a6" }}
            className="display mx-auto mt-[2cqw] max-w-[12ch] text-balance text-[10cqw] leading-none"
          >
            Seasonal supper
          </SparklesText>
          <p className="mx-auto mt-[3cqw] max-w-[28ch] text-[4.4cqw] leading-snug text-steel">
            Five courses, Friday and Saturday, £48
          </p>
        </div>
      </div>
    </div>
  );
}
