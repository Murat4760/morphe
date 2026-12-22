"use client";

import DrapeBackground from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <DrapeBackground
        className="h-full min-h-0 bg-paper text-ink"
        interactive
        pleat={32}
        wind={0.85}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[55cqw] items-start justify-center px-[5cqw] pt-[5cqw]">
          <section className="shelf w-[76cqw] p-[4cqw] text-center">
            <p className="display text-[6.5cqw] leading-none">
              Pressed linen, low light, slow evening.
            </p>
          </section>
        </div>
      </DrapeBackground>
    </div>
  );
}
