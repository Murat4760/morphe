"use client";

import { Layers, ListChecks, Tag } from "lucide-react";
import { Stage } from "@/components/demos/demo-kit";
import { AccordionApp, type AccordionItemData } from "@/components/demos/vendor/watermelon-platform/card-split-accordian";

const items: AccordionItemData[] = [
  { id: 1, title: "What is a code?", icon: <Tag size={22} />, content: "Every kit on this shelf has an ID such as UI-01. Open the ID to read the evidence." },
  { id: 2, title: "What is a verdict?", icon: <ListChecks size={22} />, content: "Keep, watch or drop, based on the licence, recent activity and the install result." },
  { id: 3, title: "What is a live demo?", icon: <Layers size={22} />, content: "A real component from the kit, running inside this page, themed with this site's colours." },
];

export default function CardSplitAccordionDemo() {
  return (
    <Stage>
      <div className="flex w-full flex-col items-center gap-4">
        <p className="text-t14 text-steel">Click a row to open it.</p>
        <div className="w-full max-w-md">
          <AccordionApp items={items} />
        </div>
      </div>
    </Stage>
  );
}
