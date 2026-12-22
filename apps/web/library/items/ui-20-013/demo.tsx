"use client";

import NumberedSteps, { type NumberedStep } from "./component";

const steps: NumberedStep[] = [
  {
    title: "Order ahead",
    description: "Call 020 7946 0018 to order.",
  },
  {
    title: "Packed hot",
    description: "Allergens are marked.",
  },
  {
    title: "Collect at side door",
    description: "Bring your order number.",
  },
];

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .pickup-demo > div { max-width: none; padding: 1.4cqw 4cqw 0; }
        .pickup-demo > div > div { max-width: none; }
        .pickup-demo h2 { font-size: 6cqw; line-height: 1; letter-spacing: -0.02em; }
        .pickup-demo div div > p { margin-top: 0.8cqw; font-size: 4.6cqw; line-height: 1.12; }
        .pickup-demo ol { margin-top: 1.8cqw; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.2cqw; }
        .pickup-demo li {
          display: grid;
          grid-template-columns: 7.5cqw minmax(0, 1fr);
          column-gap: 2.2cqw;
          align-items: center;
          padding: 0.7cqw 2.2cqw;
          border-color: var(--color-rail);
          border-radius: 2cqw;
          background: var(--color-white);
        }
        .pickup-demo li > span {
          grid-row: 1 / span 2;
          width: 7cqw;
          height: 7cqw;
          background: var(--color-ink);
          color: var(--color-paper);
          font-size: 3.8cqw;
        }
        .pickup-demo h3 { margin-top: 0; font-size: 5cqw; line-height: 1.05; letter-spacing: -0.01em; }
        .pickup-demo li p { margin-top: 0.4cqw; font-size: 4.6cqw; line-height: 1.12; }
        @container (max-width: 360px) {
          .pickup-demo ol { margin-top: 1.3cqw; gap: 1cqw; }
          .pickup-demo li { padding-block: 0.5cqw; }
        }
      `}</style>
      <div className="flex h-full items-start justify-center">
        <NumberedSteps
          title="Pickup in three steps"
          description="Order, then collect hot food."
          steps={steps}
          headingId="pickup-demo-title"
          className="pickup-demo"
        />
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[26%] border-t border-rail/50 bg-white/35" />
    </div>
  );
}
