"use client";

import { LiquidGlassCarousel } from "./component";

const dishes = [
  { src: "/library/samples/02.webp", title: "Baked fish with lemon", aspect: 4 / 3 },
  { src: "/library/samples/04.webp", title: "Pistachio baklava", aspect: 4 / 3 },
  { src: "/library/samples/06.webp", title: "Dining room at night", aspect: 4 / 3 },
  { src: "/library/samples/08.webp", title: "Avocado chickpea salad", aspect: 4 / 3 },
  { src: "/library/samples/10.webp", title: "Orange cocktails", aspect: 4 / 3 },
];

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-0 [&_p+p]:bottom-[18cqw]">
        <LiquidGlassCarousel
          items={dishes}
          background="#eef0ec"
          panelHeight={430}
          gap={18}
          className="min-h-0"
        />
      </div>
    </div>
  );
}
