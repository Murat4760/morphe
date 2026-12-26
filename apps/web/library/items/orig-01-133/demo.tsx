"use client";

import GallerySubjectFilter, { type GalleryPhoto } from "./component";

const photos: GalleryPhoto[] = [
  { id: "food-01", subject: "food", src: "/library/samples/01.webp", alt: "Shared dishes on a dark restaurant table" },
  { id: "drink-01", subject: "drinks", src: "/library/samples/05.webp", alt: "Tea glasses on a patterned cloth" },
  { id: "food-02", subject: "food", src: "/library/samples/02.webp", alt: "Whole cooked fish with lemon and salad" },
  { id: "room-01", subject: "room", src: "/library/samples/06.webp", alt: "A dining room with set tables and blue lighting" },
  { id: "food-03", subject: "food", src: "/library/samples/03.webp", alt: "Skewers, rice and grilled vegetables on white plates" },
  { id: "food-04", subject: "food", src: "/library/samples/04.webp", alt: "Two pieces of layered pastry with green filling" },
  { id: "drink-02", subject: "drinks", src: "/library/samples/10.webp", alt: "Three mixed drinks on a bar counter" },
  { id: "food-05", subject: "food", src: "/library/samples/07.webp", alt: "Flatbread cooking beside a fire" },
  { id: "food-06", subject: "food", src: "/library/samples/08.webp", alt: "A vegetable bowl with avocado and chickpeas" },
  { id: "food-07", subject: "food", src: "/library/samples/09.webp", alt: "A round loaf of bread on a board" },
  { id: "food-08", subject: "food", src: "/library/samples/11.webp", alt: "Small plated dishes on a wooden table" },
  { id: "food-09", subject: "food", src: "/library/samples/12.webp", alt: "Sliced grilled meat with green vegetables" },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <GallerySubjectFilter photos={photos} autoDemo />
    </div>
  );
}
