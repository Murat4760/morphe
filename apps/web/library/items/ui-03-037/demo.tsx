"use client";

import PluckedText from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[3%] pb-[18%] text-ink">
      <div className="w-full">
        <PluckedText text="Daily special" tension={1.1} />
        <p className="text-center text-[5cqw] leading-snug text-steel">Baked hake, lemon and herbs · £19</p>
      </div>
    </div>
  );
}
