"use client";

import DataSaverPhotoNotice, { type DataSaverPhoto } from "./component";

const photos: DataSaverPhoto[] = [
  {
    src: "/library/samples/02.webp",
    alt: "Baked fish with lemon and tomato",
    label: "Baked fish",
  },
  {
    src: "/library/samples/07.webp",
    alt: "Pizza in a wood-fired oven",
    label: "Wood oven",
  },
  {
    src: "/library/samples/04.webp",
    alt: "Two pieces of pistachio baklava",
    label: "Baklava",
  },
];

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden pb-[18%]">
      <DataSaverPhotoNotice title="Today’s dishes" photos={photos} saveData />
    </div>
  );
}
