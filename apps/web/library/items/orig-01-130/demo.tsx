"use client";

import { useEffect, useState } from "react";

import NoMatchDishHelper, { type NoMatchDish, type NoMatchFilter } from "./component";

const dishes: NoMatchDish[] = [
  { name: "Lentil soup", detail: "lemon and mint", tags: ["vegan"] },
  { name: "Citrus salad", detail: "fennel and olives", tags: ["vegan", "no-onion"] },
  { name: "Herb rice salad", detail: "dill and cucumber", tags: ["vegan", "no-onion"] },
  { name: "Chicken rice bowl", detail: "herb yoghurt", tags: ["no-onion"] },
];

const filters: NoMatchFilter[] = [
  { id: "no-onion", label: "No onion", clearLabel: "no onion" },
  { id: "vegan", label: "Vegan", clearLabel: "vegan" },
];

export default function Demo() {
  const [query, setQuery] = useState("lent");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery((current) => (current === "lent" ? "lentl" : current));
    }, 420);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="h-full w-full overflow-hidden bg-paper pb-[18%] text-ink">
      <NoMatchDishHelper
        dishes={dishes}
        filters={filters}
        defaultActiveFilters={["no-onion"]}
        query={query}
        onQueryChange={setQuery}
      />
    </div>
  );
}
