"use client";

import QuantityUnitPair from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full">
      <div className="flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[6cqw] pt-[3cqw] text-ink">
        <style>{`
          @container (max-width: 320px) {
            .quantity-card { padding: 10px !important; }
            .quantity-note { margin-top: 4px !important; }
            .quantity-form { margin-top: 7px !important; }
            .quantity-form > div > div { margin-top: 4px !important; }
          }
        `}</style>
        <section className="quantity-card shelf w-full p-[5cqw]" aria-labelledby="quantity-demo-title">
          <h2 id="quantity-demo-title" className="display text-[6.4cqw] leading-none">
            Pistachio baklava
          </h2>
          <p className="quantity-note mt-[2cqw] text-[3.8cqw] leading-snug text-steel">
            Pieces or trays, ready at 17:00. Contains nuts and gluten.
          </p>
          <div className="quantity-form mt-[2cqw] text-[4cqw] [&_input]:min-w-0 [&_input]:text-[3.5cqw] [&_select]:text-[3.5cqw] [&_select]:bg-white [&_select]:text-ink">
            <QuantityUnitPair
              label="Quantity and unit"
              inputName="baklava-quantity"
              selectName="baklava-unit"
              selectLabel="Baklava unit"
              defaultQuantity={2}
              units={["pieces", "trays"]}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
