"use client";

import FoldingFooterColumns, { type FoldingFooterGroup } from "./component";

const groups: FoldingFooterGroup[] = [
  {
    id: "visit",
    title: "Visit",
    links: [
      { label: "Menu", href: "#menu" },
      { label: "Opening hours", href: "#opening-hours" },
      { label: "Find us", href: "#find-us" },
    ],
  },
  {
    id: "book",
    title: "Book",
    links: [
      { label: "Book a table", href: "#book-a-table" },
      { label: "Large tables", href: "#large-tables" },
      { label: "Cancel or change", href: "#cancel-or-change" },
    ],
  },
  {
    id: "kitchen",
    title: "Kitchen",
    links: [
      { label: "Allergens", href: "#allergens" },
      { label: "Takeaway", href: "#takeaway" },
      { label: "Gift cards", href: "#gift-cards" },
    ],
  },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <FoldingFooterColumns groups={groups} autoDemo />
    </div>
  );
}
