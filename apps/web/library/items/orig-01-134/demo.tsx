"use client";

import PairingLines, { type PairingItem, type PairingMatch } from "./component";

const dishes: PairingItem[] = [
  { id: "lamb", name: "smoked lamb", detail: "flatbread" },
  { id: "chicken", name: "herb chicken", detail: "lemon pan sauce" },
  { id: "cauliflower", name: "spiced cauliflower", detail: "tomato seed sauce" },
];

const drinks: PairingItem[] = [
  { id: "tea", name: "black tea", detail: "warm and tannic" },
  { id: "citrus", name: "citrus cooler", detail: "bright and cold" },
  { id: "ayran", name: "mint ayran", detail: "cool and salty" },
];

const pairings: PairingMatch[] = [
  { dishId: "lamb", drinkId: "tea", reason: "cuts richness" },
  { dishId: "lamb", drinkId: "ayran", reason: "softens smoke" },
  { dishId: "chicken", drinkId: "citrus", reason: "lifts herbs" },
  { dishId: "chicken", drinkId: "tea", reason: "meets lemon" },
  { dishId: "cauliflower", drinkId: "ayran", reason: "cools heat" },
  { dishId: "cauliflower", drinkId: "citrus", reason: "brightens spice" },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <PairingLines dishes={dishes} drinks={drinks} pairings={pairings} autoDemo />
    </div>
  );
}
