"use client";

import GlazedTileWall from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full">
      <GlazedTileWall seed="lunch-counter" tilesAcross={12}>
        <div className="flex h-full items-start p-[3.5cqw]">
          <div className="shelf max-w-[78cqw] p-[2.8cqw] text-ink">
            <p className="text-[2.9cqw] font-bold uppercase tracking-[0.04em] text-steel">Lunch counter</p>
            <p className="display mt-[0.8cqw] max-w-[13ch] text-[5.4cqw] leading-[1.02]">
              Handmade tiles, warm bread, lunch at noon.
            </p>
            <p className="mt-[1.1cqw] text-[3.25cqw] font-semibold text-steel">12:00–15:00 · 020 555 0134</p>
          </div>
        </div>
      </GlazedTileWall>
    </div>
  );
}
