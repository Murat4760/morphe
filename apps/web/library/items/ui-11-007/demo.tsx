"use client";

import { RetroGrid } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-white text-ink">
      <RetroGrid angle={70} cellSize={40} opacity={0.6} lightLineColor="#14181a" darkLineColor="#14181a" />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center p-[3cqw]">
        <div className="shelf px-[5cqw] py-[2.5cqw] text-center">
          <p className="font-mono text-[5cqw] font-semibold uppercase leading-none text-steel">Open till late</p>
          <p className="display mt-[2cqw] text-[7cqw]">Night kitchen</p>
        </div>
      </div>
    </div>
  );
}
