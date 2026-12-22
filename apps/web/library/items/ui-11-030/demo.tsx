"use client";

import { Meteors } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-ink text-paper">
      <Meteors number={28} minDuration={4} maxDuration={7} />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center px-[6cqw] pt-[8cqw] text-center">
        <h2 className="display max-w-[11ch] text-[10cqw] leading-none">Supper under a slow sky</h2>
        <p className="mt-[3.5cqw] max-w-[34ch] text-[4.6cqw] leading-snug text-paper/80">
          Tuesday to Saturday, 18:00 to 23:00.
        </p>
      </div>
    </div>
  );
}
