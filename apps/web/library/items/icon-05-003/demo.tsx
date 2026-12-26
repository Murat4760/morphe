"use client";

import { WeddingDoodleIcon } from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper font-sans text-ink">
      <div className="h-full pb-[18%]">
        <div className="relative h-full w-full [container-type:inline-size]">
          <WeddingDoodleIcon name="love-letter" className="absolute left-[3%] top-[4%] w-[13%]" />
          <WeddingDoodleIcon name="love-lock" className="absolute right-[3%] top-[4%] w-[13%]" />
          <WeddingDoodleIcon name="heart-arrow" className="absolute left-[4%] top-[43%] w-[13%]" />
          <WeddingDoodleIcon name="hearts" className="absolute right-[4%] top-[43%] w-[13%]" />
          <WeddingDoodleIcon name="sparkle-heart" className="absolute bottom-[4%] left-[3%] w-[13%]" />
          <WeddingDoodleIcon name="ring" className="absolute bottom-[4%] right-[3%] w-[13%]" />
          <WeddingDoodleIcon name="rose" className="absolute left-[43.5%] top-[1%] w-[13%]" />
          <WeddingDoodleIcon name="tulip" className="absolute bottom-[1%] left-[43.5%] w-[13%]" />
          <section className="absolute left-1/2 top-1/2 flex h-[68%] w-[54%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center border border-rail bg-white px-[4cqw] text-center shadow-[0_1cqw_2cqw_rgba(23,32,42,0.1)]">
            <p className="m-0 text-[3.35cqw] font-semibold uppercase tracking-[0.13em] text-steel">Private wedding dinner</p>
            <h2 className="m-0 mt-[1.2cqw] font-display text-[6.2cqw] font-extrabold leading-none tracking-[-0.03em]">A wedding table</h2>
            <p className="m-0 mt-[1.7cqw] text-[4cqw] font-bold leading-none">Saturday · 14 June</p>
            <p className="m-0 mt-[1.2cqw] text-[3.45cqw] font-medium leading-[1.15] text-steel">Dinner at seven<br />replies by 1 May</p>
          </section>
        </div>
      </div>
    </div>
  );
}
