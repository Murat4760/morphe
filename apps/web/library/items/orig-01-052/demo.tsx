"use client";

import { useEffect } from "react";
import GuestPhotoWall, { useGuestPhotoWall, type GuestPhoto } from "./component";

const photos: GuestPhoto[] = [
  {
    id: "mezze-table",
    src: "/library/samples/01.webp",
    alt: "Mezze, bread and stew shared at a table",
    name: "Ada",
    month: "Mar",
  },
  {
    id: "oven-pizza",
    src: "/library/samples/07.webp",
    alt: "Pizza baking in a wood-fired oven",
    name: "Miro",
    month: "Apr",
  },
  {
    id: "baklava",
    src: "/library/samples/04.webp",
    alt: "Two pieces of pistachio baklava",
    name: "Lena",
    month: "May",
  },
  {
    id: "tea",
    src: "/library/samples/05.webp",
    alt: "Tea in a tulip glass",
    name: "Sefa",
    month: "Jun",
  },
  {
    id: "dining-room",
    src: "/library/samples/06.webp",
    alt: "Dining room tables at night",
    name: "Nur",
    month: "Aug",
  },
];

export default function Demo() {
  const wall = useGuestPhotoWall();
  const { selectFile } = wall;

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      fetch("/library/samples/11.webp")
        .then((response) => {
          if (!response.ok) throw new Error("sample unavailable");
          return response.blob();
        })
        .then((blob) => {
          if (!active) return;
          selectFile(new File([blob], "guest-photo.webp", { type: blob.type || "image/webp" }));
        })
        .catch(() => undefined);
    }, 430);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [selectFile]);

  return <GuestPhotoWall photos={photos} wall={wall} />;
}
