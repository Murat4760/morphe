"use client";

import JustifiedPhotoRows, { type JustifiedPhoto } from "./component";

const photos: JustifiedPhoto[] = [
  {
    src: "/library/samples/01.webp",
    alt: "A table of mezze, bread and stew",
    width: 260,
    height: 100,
    sourceWidth: 1200,
    sourceHeight: 900,
  },
  {
    src: "/library/samples/02.webp",
    alt: "Baked fish with lemon and tomato",
    width: 90,
    height: 100,
    sourceWidth: 1200,
    sourceHeight: 900,
  },
  {
    src: "/library/samples/03.webp",
    alt: "Adana kebab with rice",
    width: 240,
    height: 100,
    sourceWidth: 1200,
    sourceHeight: 900,
  },
  {
    src: "/library/samples/04.webp",
    alt: "Two pieces of pistachio baklava",
    width: 150,
    height: 100,
    sourceWidth: 1200,
    sourceHeight: 900,
  },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <JustifiedPhotoRows photos={photos} rowHeight="20cqw" gap="1.6cqw" label="Dishes and dining room photo rows" />
    </div>
  );
}
