"use client";

import LazySusanTable from "./component";

const dishes = [
  { name: "Mezze plate", price: "£9.50", src: "/library/samples/01.webp", alt: "A table of mezze, bread and stew" },
  { name: "Baked fish", price: "£18.00", src: "/library/samples/02.webp", alt: "Baked fish with lemon and tomato" },
  { name: "Adana kebab", price: "£16.50", src: "/library/samples/03.webp", alt: "Adana kebab with rice" },
  { name: "Pistachio baklava", price: "£7.00", src: "/library/samples/04.webp", alt: "Two pieces of pistachio baklava" },
  { name: "Avocado salad", price: "£10.50", src: "/library/samples/08.webp", alt: "Salad bowl with avocado and chickpeas" },
  { name: "Small starter", price: "£8.00", src: "/library/samples/11.webp", alt: "A small plated starter" },
];

export default function Demo() {
  return (
    <div className="lazy-susan-demo">
      <LazySusanTable dishes={dishes} autoDemo />
    </div>
  );
}
