"use client";

import BlurUpPhoto from "./component";

const tinyFish =
  "data:image/webp;base64,UklGRngAAABXRUJQVlA4IGwAAACwAgCdASoQAAwAA8BgJbACdGaAEDcYBQqrIVvVaAAA/NgX+oIBDrVAYqUPljZ/UlEmIEE4cbeQ10gZuDYP8sqwFP1Z6MRwT7yKuFokhcbRwwXekpClS2mN9AG9+kEGk6Esz3YD6JWrJcAAAAA=";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2%] text-ink">
      <section className="shelf w-[94cqw] p-[2cqw]" aria-label="Baked fish photo">
        <div className="flex items-start gap-[2.4cqw]">
          <div className="w-[47cqw] shrink-0 text-[4.5cqw]">
            <BlurUpPhoto
              src="/library/samples/02.webp"
              alt="Baked fish with lemon and tomato"
              width={1200}
              height={900}
              dishName="Baked fish"
              placeholder={tinyFish}
              revealDelayMs={1200}
            />
          </div>
          <div className="min-w-0 flex-1 pt-[0.8cqw]">
            <p className="font-mono text-[3.3cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
              Today’s plate
            </p>
            <h2 className="display mt-[1.2cqw] text-[5.4cqw] leading-none">Baked fish</h2>
            <p className="mt-[1.5cqw] text-[4.2cqw] font-medium leading-snug text-ink">
              Lemon, tomato and herbs.
            </p>
            <p className="mt-[2.2cqw] border-t border-rail pt-[2cqw] text-[3.6cqw] leading-snug text-steel">
              The frame keeps its shape while the photo sharpens.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
