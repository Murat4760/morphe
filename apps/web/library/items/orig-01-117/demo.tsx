"use client";

import OrderingPausedPanel, { type OrderingMenuItem } from "./component";

const menuItems: OrderingMenuItem[] = [
  { id: "fish", name: "Baked fish", note: "lemon and tomato", priceCents: 1450 },
  { id: "salad", name: "Chickpea salad", note: "avocado and herbs", priceCents: 980 },
  { id: "baklava", name: "Pistachio baklava", note: "two pieces", priceCents: 520 },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <OrderingPausedPanel
        menuItems={menuItems}
        reason="The till is restarting, so the kitchen is taking phone orders."
        pauseForSeconds={7}
        phoneHref="tel:02079460018"
        phoneLabel="020 7946 0018"
      />
    </div>
  );
}
