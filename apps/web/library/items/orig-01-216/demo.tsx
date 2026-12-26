"use client";

import RecipeIndexBox from "./component";

const recipes = [
  {
    id: "soup",
    tab: "Soup",
    title: "Leek potato soup",
    yield: "Serves 4",
    time: "30 min",
    lines: [
      "Leek, potato and thyme",
      "Simmer, then blend smooth",
      "Allergens: milk and celery",
      "Menu price £7",
    ],
    footer: "Kitchen 12:00–15:00 · 020 7946 0018",
  },
  {
    id: "hake",
    tab: "Fish",
    title: "Baked hake",
    yield: "Serves 2",
    time: "24 min",
    lines: [
      "Hake, lemon and capers",
      "Bake until just opaque",
      "Allergens: fish and milk",
      "Menu price £18",
    ],
    footer: "Kitchen 12:00–15:00 · 020 7946 0018",
  },
  {
    id: "cake",
    tab: "Cake",
    title: "Olive oil cake",
    yield: "Serves 8",
    time: "50 min",
    lines: [
      "Olive oil, citrus and eggs",
      "Bake until the centre springs",
      "Allergens: egg and gluten",
      "Menu price £6",
    ],
    footer: "Kitchen 12:00–15:00 · 020 7946 0018",
  },
];

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper text-ink">
      <div className="h-full pb-[18%]">
        <RecipeIndexBox recipes={recipes} autoDemo />
      </div>
    </div>
  );
}
