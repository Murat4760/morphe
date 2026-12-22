"use client";

import SoldOutDishCard from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2.5%] text-ink">
      <div className="w-[94cqw] text-[clamp(12px,3.8cqw,22px)]">
        <SoldOutDishCard
          name="Pistachio baklava"
          description="Two pieces with honey and thick cream."
          price="£8.00"
          soldOut
          image={{
            src: "/library/samples/04.webp",
            alt: "Two pieces of pistachio baklava",
            width: 1200,
            height: 900,
          }}
        />
      </div>
    </div>
  );
}
