"use client";

import ImageCarousel from "./component";

const drinks = [
  { id: 1, title: "A glass of black tea", image: "/library/samples/05.webp" },
  { id: 2, title: "Cocktails at the bar", image: "/library/samples/10.webp" },
  { id: 3, title: "Wine with a starter", image: "/library/samples/11.webp" },
  { id: 4, title: "The dining room at night", image: "/library/samples/06.webp" },
];

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper px-[3%] pt-[3%] pb-[21%]">
      <ImageCarousel items={drinks} />
    </div>
  );
}
