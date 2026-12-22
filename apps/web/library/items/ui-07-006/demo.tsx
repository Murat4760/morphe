"use client";

import Announcement4 from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full flex-col items-start px-0 pt-0">
        <div className="w-full">
          <Announcement4
            message={
              <span className="text-[4.4cqw] leading-snug">
                We close at 21:00 on Sunday.
              </span>
            }
            actionLabel={<span className="text-[4cqw]">See hours</span>}
          />
        </div>
        <div className="mx-[6cqw] mt-[4cqw] flex-1 self-stretch rounded-t-[3cqw] border border-rail bg-white/70 p-[4cqw]">
          <div className="h-[2.2cqw] w-[28cqw] rounded-full bg-rail/70" />
          <div className="mt-[3cqw] h-[2.2cqw] w-[48cqw] rounded-full bg-rail/50" />
          <div className="mt-[3cqw] h-[16cqw] rounded-[2cqw] bg-plate" />
        </div>
      </div>
    </div>
  );
}
