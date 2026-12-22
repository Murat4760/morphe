"use client";

import { Dots } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[6cqw] pb-[20cqw] text-ink">
      <div className="shelf w-[82cqw] p-[5cqw]">
        <div className="flex items-center gap-[2.5cqw]">
          <p className="display min-w-0 text-[5.2cqw] leading-none">Checking the book</p>
          <Dots className="w-[9cqw] shrink-0" />
        </div>
        <p className="mt-[2.5cqw] text-[3.4cqw] leading-snug text-steel">Table for two at 19:30. Open 12:00-23:00 · 000 000 0000</p>
      </div>
    </div>
  );
}
