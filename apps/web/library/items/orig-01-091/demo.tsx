"use client";

import { useEffect, useRef, useState } from "react";
import CoverMosaic, { type CoverMosaicPhoto } from "./component";

const photos: CoverMosaicPhoto[] = [
  { src: "/library/samples/01.webp", alt: "Shared plates with bread, salad and grilled chicken", label: "Shared plates" },
  { src: "/library/samples/02.webp", alt: "Baked fish with lemon, tomato and onion", label: "Baked fish" },
  { src: "/library/samples/03.webp", alt: "Grilled skewer with flatbread, pepper and rice", label: "Grill plate" },
  { src: "/library/samples/04.webp", alt: "Two pieces of pistachio pastry on a white plate", label: "Pistachio pastry" },
  { src: "/library/samples/05.webp", alt: "Tea glasses on a patterned tablecloth", label: "Tea service" },
  { src: "/library/samples/06.webp", alt: "Dining room tables set with glasses and candles", label: "Dining room" },
  { src: "/library/samples/07.webp", alt: "Pizza baking in front of a wood fire", label: "Pizza oven" },
  { src: "/library/samples/08.webp", alt: "Vegetable grain bowl with avocado and chickpeas", label: "Garden bowl" },
  { src: "/library/samples/09.webp", alt: "Crusty bread loaf on a wooden board", label: "Bread loaf" },
  { src: "/library/samples/10.webp", alt: "Orange and citrus drinks on a dark bar", label: "Citrus drinks" },
  { src: "/library/samples/11.webp", alt: "Small fried plate with a cold orange drink", label: "Small plate" },
  { src: "/library/samples/12.webp", alt: "Sliced steak with asparagus and carrots", label: "Sliced steak" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [motion, setMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure = () => setMotion(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    measure();
    media.addEventListener("change", measure);
    return () => media.removeEventListener("change", measure);
  }, []);

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden bg-paper p-2 pb-[20%] text-ink">
      <CoverMosaic
        photos={photos}
        title="Room and plates"
        eyebrow="Sample photo set"
        autoOpen={motion}
        autoOpenDelay={2400}
        autoCloseDelay={2600}
      />
    </div>
  );
}
