"use client";

import StoryQuotes, { type StoryQuote } from "./component";

const quotes: StoryQuote[] = [
  {
    id: "bread",
    quote: "The bread arrived warm, and the fish was enough for two.",
    name: "Mina",
    detail: "Dinner guest",
    image: {
      src: "/library/samples/09.webp",
      alt: "Round sourdough loaf",
      width: 1200,
      height: 900,
    },
  },
  {
    id: "salad",
    quote: "The salad was crisp, bright and properly filling.",
    name: "Theo",
    detail: "First visit",
    image: {
      src: "/library/samples/08.webp",
      alt: "Salad bowl with avocado and chickpeas",
      width: 1200,
      height: 900,
    },
  },
  {
    id: "baklava",
    quote: "Quiet room, quick service and baklava worth saving room for.",
    name: "Leyla",
    detail: "Birthday table",
    image: {
      src: "/library/samples/04.webp",
      alt: "Two pieces of pistachio baklava",
      width: 1200,
      height: 900,
    },
  },
];

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2%] text-ink">
      <div className="w-[94cqw] text-[5cqw]">
        <StoryQuotes quotes={quotes} title="Guest quotes" />
      </div>
    </div>
  );
}
