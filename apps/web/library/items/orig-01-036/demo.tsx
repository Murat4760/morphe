"use client";

import SupplierTrail, { type SupplierStop } from "./component";

const stops: SupplierStop[] = [
  {
    id: "dairy",
    type: "Dairy",
    km: 18,
    days: 1,
    detail: "Morning milk becomes the soft cheese for flatbread.",
  },
  {
    id: "mill",
    type: "Mill",
    km: 64,
    days: 2,
    detail: "Stone-milled grain gives the dough its nutty edge.",
  },
  {
    id: "orchard",
    type: "Orchard",
    km: 42,
    days: 2,
    detail: "Pears are poached for the spiced sorbet.",
  },
  {
    id: "garden",
    type: "Market garden",
    km: 12,
    days: 1,
    detail: "Leaves are cut at sunrise and washed in the kitchen.",
  },
  {
    id: "apiary",
    type: "Apiary",
    km: 27,
    days: 3,
    detail: "A small honey harvest finishes the cheese plate.",
  },
];

export default function Demo() {
  return <SupplierTrail stops={stops} autoScroll />;
}
