"use client";

import StoryboardStrip, { type StoryboardPanel } from "./component";

const panels: StoryboardPanel[] = [
  {
    id: "bread",
    title: "Bread landing",
    action: "Steam over the crumb",
    duration: 5,
    src: "/library/samples/09.webp",
    alt: "Round sourdough loaf",
  },
  {
    id: "grill",
    title: "Grill close",
    action: "Hold on the flame",
    duration: 7,
    src: "/library/samples/07.webp",
    alt: "Pizza in a wood-fired oven",
  },
  {
    id: "room",
    title: "Room wide",
    action: "Pan across tables",
    duration: 6,
    src: "/library/samples/06.webp",
    alt: "Dining room at night",
  },
  {
    id: "sweet",
    title: "Sweet finish",
    action: "Syrup catches light",
    duration: 7,
    src: "/library/samples/04.webp",
    alt: "Two pieces of pistachio baklava",
  },
];

export default function Demo() {
  return (
    <div className="h-full w-full">
      <StoryboardStrip panels={panels} title="Supper reel plan" autoDemo />
    </div>
  );
}
