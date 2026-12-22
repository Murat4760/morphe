"use client";

import { ReflectionCarousel } from "./component";

const items = [
  { src: "/library/samples/02.webp", alt: "Baked fish with lemon and tomato", title: "Sea / Bass", subtitle: "Lemon and herbs" },
  { src: "/library/samples/07.webp", alt: "Flatbread in a wood fired oven", title: "Wood / Fire", subtitle: "Flatbread at noon" },
  { src: "/library/samples/08.webp", alt: "Green salad bowl with avocado and grains", title: "Garden / Bowl", subtitle: "Leaves and grains" },
  { src: "/library/samples/11.webp", alt: "Small plated starter", title: "Seasonal / Plate", subtitle: "From the kitchen" },
  { src: "/library/samples/12.webp", alt: "Sliced steak with asparagus", title: "Sharing / Grill", subtitle: "For two" },
  { src: "/library/samples/04.webp", alt: "Two pieces of pistachio baklava", title: "Honey / Baklava", subtitle: "With cream" },
];

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper text-ink">
      <ReflectionCarousel
        items={items}
        theme="dark"
        backgroundColor="#eef0ec"
        autoRotate
        autoRotateSpeed={0.11}
        playVideos={false}
        pauseOnHover
        dragRotation
        wheelRotation
        keyboardNavigation
        reflection
        reflectionStrength={0.65}
        lens
        titleSize={0.24}
        panelHeight={1.5}
        ariaLabel="Dish carousel"
      />
    </div>
  );
}
