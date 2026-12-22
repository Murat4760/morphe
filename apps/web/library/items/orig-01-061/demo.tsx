"use client";

import PrintableMenuSheet, { type PrintableMenuSection } from "./component";

const sections: PrintableMenuSection[] = [
  {
    title: "Morning",
    note: "until 12:00",
    items: [
      { name: "Menemen", detail: "eggs, tomato and pepper", price: 7.5 },
      { name: "Simit plate", detail: "cheese, olives and honey", price: 6.5 },
    ],
  },
  {
    title: "Lunch",
    note: "from 12:00",
    items: [
      { name: "Lentil soup", detail: "lemon and mint", price: 5 },
      { name: "Chicken rice bowl", detail: "herb salad and yoghurt", price: 9.5 },
    ],
  },
];

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden pb-[18%]">
      <PrintableMenuSheet
        title="Today’s menu"
        subtitle="Printed without photos"
        sections={sections}
        footerNote="Tell the team about allergies before ordering."
        currency="GBP"
      />
    </div>
  );
}
