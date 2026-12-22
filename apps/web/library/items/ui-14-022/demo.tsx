"use client";

import VhsTape from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-black text-white">
      <VhsTape
        src="/library/samples/06.webp"
        alt="Dining room at night"
        width={1200}
        height={900}
        wear={0.42}
        bleed={5}
        tracking={0.32}
        className="absolute inset-0"
      />
      <div className="pointer-events-none absolute left-[4cqw] top-[4cqw] max-w-[70cqw]">
        <p className="rounded-[1.2cqw] bg-black/55 px-[2cqw] py-[1.2cqw] text-[4.2cqw] font-semibold leading-tight text-white">
          Dining room, first seating
        </p>
      </div>
    </div>
  );
}
