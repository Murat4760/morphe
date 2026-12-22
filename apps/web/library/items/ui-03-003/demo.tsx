"use client";

import LightboxGrid from "./component";

const images = [
  { src: "/library/samples/11.webp", alt: "Small plated starter", width: 1200, height: 900 },
  { src: "/library/samples/06.webp", alt: "Dining room at night", width: 1200, height: 900 },
  { src: "/library/samples/10.webp", alt: "Three cocktails on the bar", width: 1200, height: 900 },
];

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper px-[4%] pt-[4%] pb-[21%]">
      <LightboxGrid
        images={images}
        className="h-full max-w-none [&>ul]:h-full [&>ul]:grid-rows-2 [&>ul_button]:h-full [&>ul_button]:aspect-auto"
      />
    </div>
  );
}
