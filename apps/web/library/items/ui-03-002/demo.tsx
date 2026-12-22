"use client";

import ShapeHero, { type HeroShape } from "./component";

const PILL = "h-8 px-3.5 font-semibold text-t14 tracking-tight";
const OUTLINE = "border border-rail bg-white text-ink";
const SOLID = "bg-ink text-paper";
const PLATE = "bg-plate text-ink";

const SHAPES: HeroShape[] = [
  { id: "sourdough", content: "Sourdough", className: `${PILL} ${SOLID}` },
  { id: "mezze", content: "Warm mezze", className: `${PILL} ${PLATE}` },
  { id: "dot-1", className: `size-7 ${PLATE}` },
  { id: "flatbread", content: "Flatbread", className: `${PILL} ${OUTLINE}` },
  { id: "tulip-tea", content: "Tulip tea", className: `${PILL} ${SOLID}` },
  { id: "dot-2", className: `size-6 ${SOLID}` },
  { id: "baklava", content: "Baklava", className: `${PILL} ${OUTLINE}` },
  { id: "wood-oven", content: "Wood oven", className: `${PILL} ${PLATE}` },
  { id: "dot-3", className: `size-8 ${OUTLINE}` },
  { id: "lemon-fish", content: "Lemon fish", className: `${PILL} ${OUTLINE}` },
  { id: "cold-wine", content: "Cold wine", className: `${PILL} ${SOLID}` },
  { id: "dot-4", className: `size-7 ${PLATE}` },
  { id: "sesame", content: "Sesame ring", className: `${PILL} ${OUTLINE}` },
  { id: "charcoal", content: "Charcoal", className: `${PILL} ${SOLID}` },
];

export default function Demo() {
  return (
    <div className="flex h-full w-full flex-col bg-paper pb-[72px] text-ink">
      <ShapeHero
        as="h2"
        title="Fresh bread, poured tea"
        headingClassName="display text-[clamp(1.25rem,5.4cqw,2.2rem)]! leading-tight!"
        description={null}
        actions={null}
        shapes={SHAPES}
        fill={0.2}
        className="min-h-0 flex-1 border-b border-rail bg-paper px-3 pt-3 pb-2 text-ink"
      />
    </div>
  );
}
