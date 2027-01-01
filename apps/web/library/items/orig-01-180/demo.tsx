"use client";

import SlideReelViewer from "./component";

const slides = [
  { src: "/library/samples/01.webp", alt: "A table of mezze, bread and stew", caption: "Mezze for the table" },
  { src: "/library/samples/02.webp", alt: "Baked fish with lemon and tomato", caption: "Baked fish" },
  { src: "/library/samples/03.webp", alt: "Adana kebab with rice", caption: "Adana kebab" },
  { src: "/library/samples/04.webp", alt: "Two pieces of pistachio baklava", caption: "Pistachio baklava" },
  { src: "/library/samples/05.webp", alt: "Tea in a tulip glass", caption: "Tea after dinner" },
  { src: "/library/samples/06.webp", alt: "A dining room at night", caption: "Evening room" },
  { src: "/library/samples/07.webp", alt: "Pizza in a wood-fired oven", caption: "Wood-fired pizza" },
];

export default function Demo() {
  return (
    <div className="slide-reel-demo">
      <SlideReelViewer slides={slides} />
    </div>
  );
}
