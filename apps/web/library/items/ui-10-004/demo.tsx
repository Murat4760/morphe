"use client";

import { MotionConfig } from "motion/react";
import ThreeDPhotoCarousel from "./component";

const cards = [
  { src: "/library/samples/08.webp", alt: "Garden salad", width: 1200, height: 900 },
  { src: "/library/samples/12.webp", alt: "Steak and asparagus", width: 1200, height: 900 },
  { src: "/library/samples/07.webp", alt: "Wood-fired pizza", width: 1200, height: 900 },
  { src: "/library/samples/01.webp", alt: "Mezze for two", width: 1200, height: 900 },
  { src: "/library/samples/02.webp", alt: "Lemon fish", width: 1200, height: 900 },
  { src: "/library/samples/04.webp", alt: "Pistachio baklava", width: 1200, height: 900 },
  { src: "/library/samples/05.webp", alt: "Black tea", width: 1200, height: 900 },
  { src: "/library/samples/09.webp", alt: "Fresh sourdough", width: 1200, height: 900 },
];

export default function Demo() {
  return (
    <div className="h-full w-full bg-ink pb-[20%]">
      <MotionConfig reducedMotion="user">
        <ThreeDPhotoCarousel cards={cards} />
      </MotionConfig>
    </div>
  );
}
