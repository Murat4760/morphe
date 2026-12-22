"use client";

import { useEffect, useState, type ReactNode } from "react";
import PageFlip from "./component";

type Dish = {
  name: string;
  note: string;
  allergens: string;
  price: string;
};

function CoursePage({ title, dishes, page }: { title: string; dishes: Dish[]; page: number }) {
  return (
    <div className="flex size-full flex-col px-[8cqw] pb-[6cqw] pt-[8cqw] text-ink">
      <p className="text-[4.4cqw] font-semibold uppercase tracking-[0.16em] text-steel">{title}</p>
      <div className="mt-[2.5cqw] h-px w-[12cqw] bg-steel/50" />
      <ul className="mt-[5cqw] flex flex-col gap-[4.5cqw]">
        {dishes.map((dish) => (
          <li key={dish.name}>
            <p className="flex items-baseline gap-[2cqw]">
              <span className="text-[7.8cqw] font-semibold leading-none">{dish.name}</span>
              <span className="mb-[1cqw] flex-1 self-end border-b border-dotted border-rail" />
              <span className="text-[6.8cqw] font-semibold tabular-nums">{dish.price}</span>
            </p>
            <p className="mt-[1.2cqw] text-[5.4cqw] leading-tight text-steel">{dish.note}</p>
            <p className="mt-[0.8cqw] text-[4.8cqw] leading-tight text-steel">{dish.allergens}</p>
          </li>
        ))}
      </ul>
      <p className="mt-auto text-center text-[4cqw] tabular-nums text-steel">{page}</p>
    </div>
  );
}

function TextPage({ children, page }: { children: ReactNode; page: number }) {
  return (
    <div className="flex size-full flex-col px-[9cqw] pb-[7cqw] pt-[10cqw] text-ink">
      {children}
      <p className="mt-auto text-center text-[4cqw] tabular-nums text-steel">{page}</p>
    </div>
  );
}

const pages: ReactNode[] = [
  <div className="flex size-full flex-col items-center justify-center bg-ink px-[9cqw] text-center text-paper" key="cover">
    <p className="font-mono text-[4.6cqw] font-semibold uppercase tracking-[0.18em] text-paper/70">Winter menu</p>
    <p className="display mt-[5cqw] text-[8cqw] leading-none">Tonight&apos;s menu</p>
    <p className="mt-[5cqw] text-[5.4cqw] leading-snug text-paper/75">Wood fired dishes and natural wine</p>
    <p className="absolute bottom-[7cqw] text-[4.4cqw] text-paper/60">Turn the corner</p>
  </div>,
  <TextPage page={1} key="welcome">
    <p className="display text-[8.5cqw] leading-none">Welcome</p>
    <p className="mt-[4cqw] text-[5.8cqw] leading-snug text-steel">
      A small dining room serving seasonal plates, baked fish and warm bread.
    </p>
    <dl className="mt-[7cqw] grid grid-cols-[auto_1fr] gap-x-[4cqw] gap-y-[2.5cqw] text-[5.2cqw] leading-tight">
      <dt className="font-semibold">Lunch</dt>
      <dd>12:00 to 14:30</dd>
      <dt className="font-semibold">Dinner</dt>
      <dd>18:00 to 22:00</dd>
      <dt className="font-semibold">Phone</dt>
      <dd>020 7946 0100</dd>
    </dl>
    <p className="mt-[5cqw] text-[4.8cqw] leading-snug text-steel">Tell us about allergies when you book.</p>
  </TextPage>,
  <CoursePage
    key="starters"
    title="To start"
    page={2}
    dishes={[
      { name: "Bean soup", note: "Rosemary and olive oil", allergens: "Vegan, gluten free", price: "£8" },
      { name: "Cured trout", note: "Pickled fennel and rye", allergens: "Fish, gluten", price: "£12" },
    ]}
  />,
  <CoursePage
    key="mains"
    title="Mains"
    page={3}
    dishes={[
      { name: "Baked hake", note: "Lemon, tomato and capers", allergens: "Fish", price: "£19" },
      { name: "Gnocchi", note: "Mushroom and pecorino", allergens: "Gluten, milk, egg", price: "£16" },
    ]}
  />,
  <CoursePage
    key="sides"
    title="On the side"
    page={4}
    dishes={[
      { name: "Green salad", note: "Herbs and mustard dressing", allergens: "Mustard", price: "£6" },
      { name: "Roast carrots", note: "Honey, cumin and yogurt", allergens: "Milk", price: "£7" },
    ]}
  />,
  <CoursePage
    key="desserts"
    title="Desserts"
    page={5}
    dishes={[
      { name: "Baklava", note: "Pistachio and orange syrup", allergens: "Gluten, nuts, milk", price: "£8" },
      { name: "Mousse", note: "Dark chocolate and sea salt", allergens: "Milk, egg", price: "£7" },
    ]}
  />,
  <CoursePage
    key="drinks"
    title="By the glass"
    page={6}
    dishes={[
      { name: "House white", note: "Dry, citrus and pear", allergens: "Sulphites", price: "£7" },
      { name: "House red", note: "Soft, cherry and spice", allergens: "Sulphites", price: "£7" },
    ]}
  />,
  <div className="flex size-full flex-col items-center justify-center bg-ink px-[9cqw] text-center text-paper" key="back">
    <p className="display text-[8cqw] leading-none">Thank you</p>
    <p className="mt-[5cqw] text-[5cqw] leading-snug text-paper/75">14 Market Lane</p>
    <p className="mt-[2cqw] text-[4.6cqw] text-paper/60">Open Tuesday to Sunday</p>
  </div>,
];

export default function Demo() {
  const [spread, setSpread] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setSpread(1), 1000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[4cqw] pb-[20cqw] pt-[3cqw]">
      <PageFlip pages={pages} singleBelow={100} spread={spread} className="w-[78cqw] max-w-none" />
      </div>
    </div>
  );
}
