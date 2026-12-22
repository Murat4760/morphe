"use client";

import PaymentOptionsRow, { type PaymentMethod } from "./component";

const methods: PaymentMethod[] = [
  { id: "cash", label: "Cash", icon: "cash" },
  { id: "card", label: "Card", icon: "card" },
  { id: "contactless", label: "Contactless", icon: "contactless" },
  { id: "meal-card", label: "Meal card", icon: "meal-card" },
];

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[4%] pt-[5%] text-ink">
      <section className="shelf w-[91cqw] p-[3.5cqw]" aria-labelledby="payment-demo-title">
        <div className="flex items-baseline justify-between gap-[3cqw]">
          <h2 id="payment-demo-title" className="display text-[5.4cqw] leading-none">
            Payment
          </h2>
          <p className="font-mono text-[3.2cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            At the till
          </p>
        </div>
        <p className="mt-[1.6cqw] text-[4cqw] leading-snug text-steel">
          Pay at the table or at the counter.
        </p>
        <div className="mt-[2.6cqw] text-[4.15cqw]">
          <PaymentOptionsRow methods={methods} />
        </div>
      </section>
    </div>
  );
}
