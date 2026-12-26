"use client";

import HouseMilestonesRail, { type HouseMilestone } from "./component";

const milestones: HouseMilestone[] = [
  {
    year: "1998",
    title: "First oven",
    text: "Wood fire lit each morning. Bread came before lunch.",
    image: "/library/samples/07.webp",
    imageAlt: "Pizza in a wood-fired oven",
  },
  {
    year: "2006",
    title: "Second room",
    text: "Twelve more seats opened. The old door stayed.",
    image: "/library/samples/06.webp",
    imageAlt: "Dining room at night",
  },
  {
    year: "2014",
    title: "House bread",
    text: "A daily sourdough batch replaced bought loaves.",
    image: "/library/samples/09.webp",
    imageAlt: "Round sourdough loaf",
  },
  {
    year: "2021",
    title: "Seasonal fish",
    text: "The menu began following the morning catch.",
    image: "/library/samples/02.webp",
    imageAlt: "Baked fish with lemon and tomato",
  },
  {
    year: "2025",
    title: "Tea after supper",
    text: "A small tea service closed the evening.",
    image: "/library/samples/05.webp",
    imageAlt: "Tea in a tulip glass",
  },
];

export default function Demo() {
  return (
    <div className="box-border h-full w-full pb-[18%]">
      <HouseMilestonesRail milestones={milestones} autoDemo />
    </div>
  );
}
