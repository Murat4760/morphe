"use client";

import PageMinimap, { type PageMinimapSection } from "./component";

const sections: PageMinimapSection[] = [
  {
    id: "menu",
    label: "Menu",
    kicker: "Today",
    text: "Wood fired plates, seasonal vegetables and fresh bread.",
    image: "/library/samples/07.webp",
    alt: "Pizza baking in a wood fired oven",
    ratio: 58,
  },
  {
    id: "hours",
    label: "Hours",
    kicker: "Plan",
    text: "Open Tuesday to Sunday, 12:00-22:30. The kitchen closes at 22:00.",
    ratio: 42,
  },
  {
    id: "gallery",
    label: "Gallery",
    kicker: "Inside",
    text: "A small look at the oven, the dining room and today's plates.",
    image: "/library/samples/04.webp",
    alt: "Two pieces of baklava with pistachio",
    ratio: 66,
  },
  {
    id: "booking",
    label: "Booking",
    kicker: "Tables",
    text: "Tables for two to eight guests. Call 030 300 0030 after 10:00.",
    image: "/library/samples/06.webp",
    alt: "Round dining tables set for dinner",
    ratio: 50,
  },
];

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper" style={{ boxSizing: "border-box", padding: "1.5%", paddingBottom: "max(58px, 21%)" }}>
      <PageMinimap sections={sections} autoDemo />
    </div>
  );
}
