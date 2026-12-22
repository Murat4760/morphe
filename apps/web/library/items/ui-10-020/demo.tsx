"use client";

import BackgroundMedia from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-ink text-white">
      <div className="photo-scrim relative h-full w-full">
        <style>{`
          .photo-scrim > div:first-child {
            height: 100% !important; min-height: 0 !important; max-height: none !important;
          }
          .photo-scrim > div:first-child img { border-bottom-right-radius: 14cqw; }
          .photo-scrim-copy { text-shadow: 0 1px 12px rgba(0,0,0,0.45); }
        `}</style>
        <BackgroundMedia
          variant="dark"
          type="image"
          src="/library/samples/06.webp"
          alt="Dining room at night"
          width={1200}
          height={900}
        />
        <div className="photo-scrim-copy absolute inset-0 z-20 flex flex-col px-[6cqw] pt-[5cqw]">
          <div className="max-w-[72cqw]">
            <h2 className="display text-white text-[10cqw] leading-[1.02]">
              Dinner in a quiet room.
            </h2>
            <p className="mt-[1.6cqw] max-w-[58cqw] text-[4cqw] leading-[1.25] text-white/90">
              Seasonal plates from 5.30 pm, with the last table at 10 pm.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
