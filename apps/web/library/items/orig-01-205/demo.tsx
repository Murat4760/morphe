"use client";

import OrderAgainCard, { type OrderAgainLine } from "./component";

const lastOrder: OrderAgainLine[] = [
  { id: "chicken", name: "Charred chicken", note: "lemon pan juices", price: 16, quantity: 1 },
  { id: "flatbread", name: "Warm flatbread", note: "sesame crust", price: 5, quantity: 2 },
  { id: "salad", name: "Citrus salad", note: "mint and olives", price: 9, quantity: 1 },
];

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper pb-[max(58px,18%)] text-ink">
      <OrderAgainCard
        initialItems={lastOrder}
        storageKey="morphe-library-order-again-demo"
        currency="USD"
        locale="en-US"
        autoDemo
        className="h-full"
      />
    </div>
  );
}
