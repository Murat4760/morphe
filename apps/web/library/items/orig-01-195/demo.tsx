"use client";

import { useEffect, useRef, useState } from "react";
import DishVersionHistory, { type DishVersion } from "./component";

const leekGreen = "#5f7658";
const herbGreen = "#2f5b45";
const cream = "#f0ead8";
const nutBrown = "#7c5b43";
const paleOnion = "#d9c9b6";
const charLine = "#303936";

const versions: DishVersion[] = [
  {
    id: "first",
    label: "v1",
    title: "Charred leeks",
    reason: "The first plate was sharp and cool.",
    plate: [
      { id: "leek", label: "charred leeks", kind: "wedge", x: 96, y: 100, rotate: -18, color: leekGreen },
      { id: "yoghurt", label: "whipped yoghurt", kind: "sauce", x: 101, y: 126, rotate: 4, color: cream },
      { id: "onion", label: "pickled onion", kind: "ring", x: 124, y: 80, rotate: 12, color: paleOnion },
    ],
  },
  {
    id: "crunch",
    label: "v2",
    title: "Charred leeks",
    added: ["hazelnuts", "parsley"],
    removed: ["pickled onion"],
    reason: "Crunch and herbs balanced the soft leeks.",
    plate: [
      { id: "leek", label: "charred leeks", kind: "wedge", x: 94, y: 99, rotate: -18, color: leekGreen },
      { id: "yoghurt", label: "whipped yoghurt", kind: "sauce", x: 101, y: 126, rotate: 4, color: cream },
      { id: "nuts", label: "hazelnuts", kind: "crumb", x: 121, y: 101, rotate: 0, color: nutBrown },
      { id: "parsley-a", label: "parsley", kind: "leaf", x: 75, y: 88, rotate: -31, color: herbGreen },
      { id: "parsley-b", label: "parsley", kind: "leaf", x: 117, y: 75, rotate: 29, color: herbGreen },
    ],
  },
  {
    id: "current",
    label: "v3",
    title: "Charred leeks",
    added: ["chickpea crumb"],
    removed: ["whipped yoghurt"],
    longer: ["leeks"],
    reason: "Longer char made it fuller.",
    plate: [
      { id: "leek", label: "long-charred leeks", kind: "wedge", x: 94, y: 100, rotate: -18, color: charLine },
      { id: "crumb", label: "chickpea crumb", kind: "crumb", x: 121, y: 112, rotate: 0, color: nutBrown },
      { id: "peel", label: "lemon peel", kind: "shred", x: 107, y: 80, rotate: 4, color: paleOnion },
      { id: "parsley", label: "parsley", kind: "leaf", x: 77, y: 90, rotate: -28, color: herbGreen },
    ],
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const interactedRef = useRef(false);
  const [activeId, setActiveId] = useState(versions[0].id);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches && !rootRef.current?.closest("[data-preview-item]")) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!interactedRef.current) setActiveId("crunch");
      }, 700),
      window.setTimeout(() => {
        if (!interactedRef.current) setActiveId("current");
      }, 2100),
      window.setTimeout(() => {
        if (!interactedRef.current) setActiveId("first");
      }, 3500),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden bg-paper p-[1.5%] pb-[max(58px,19%)] text-ink">
      <DishVersionHistory
        versions={versions}
        value={activeId}
        onValueChange={(id) => {
          interactedRef.current = true;
          setActiveId(id);
        }}
      />
    </div>
  );
}
