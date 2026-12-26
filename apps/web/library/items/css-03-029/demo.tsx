"use client";

import FoilMemberCard from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pb-[20%] pt-[5%] text-ink">
      <div className="w-[94cqw] text-[clamp(9px,3.9cqw,24px)]">
        <FoilMemberCard initial="R" number="0417" validThrough="12/27" />
      </div>
    </div>
  );
}
