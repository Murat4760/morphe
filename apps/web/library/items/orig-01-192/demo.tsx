"use client";

import FindOnThisMenu, { type MenuFindSection } from "./component";

const sections: MenuFindSection[] = [
  {
    id: "starters",
    title: "Starters",
    dishes: [
      {
        id: "flatbread",
        name: "Herb flatbread",
        description: "Whipped feta and herb oil",
        price: "£7",
      },
      {
        id: "leeks",
        name: "Charred leeks",
        description: "Almond crumbs and herb dressing",
        price: "£8",
      },
    ],
  },
  {
    id: "mains",
    title: "Mains",
    dishes: [
      {
        id: "fish",
        name: "Baked fish",
        description: "Lemon, tomato and herb rice",
        price: "£18",
      },
      {
        id: "lamb",
        name: "Slow lamb",
        description: "Herb crust and roast carrots",
        price: "£19",
      },
      {
        id: "rice",
        name: "Mushroom rice",
        description: "Thyme butter and crisp onions",
        price: "£15",
      },
    ],
  },
  {
    id: "after",
    title: "After",
    dishes: [
      {
        id: "tart",
        name: "Lemon tart",
        description: "Lemon cream and herb",
        price: "£8",
      },
      {
        id: "tea",
        name: "Iced herb tea",
        description: "Peach and mint",
        price: "£4",
      },
    ],
  },
];

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper p-[1.5%]" style={{ boxSizing: "border-box", paddingBottom: "max(58px, 21%)" }}>
      <FindOnThisMenu sections={sections} autoDemo />
    </div>
  );
}
