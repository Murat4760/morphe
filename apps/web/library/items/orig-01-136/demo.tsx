"use client";

import ChangedBasketNotice, { type BasketChange } from "./component";

const changes: BasketChange[] = [
  { id: "soup", dish: "Leek soup", was: "£8", now: "£9" },
  { id: "tart", dish: "Plum tart", was: "on the menu", now: "not available today", unavailable: true },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <ChangedBasketNotice changes={changes} />
    </div>
  );
}
