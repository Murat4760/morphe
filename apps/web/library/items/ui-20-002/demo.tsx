"use client";

import { useEffect, useRef, useState } from "react";
import OrderReview, { type OrderReviewItem } from "./component";

const items: OrderReviewItem[] = [
  {
    id: "fish",
    name: "Baked sea bass",
    detail: "Lemon, herbs · contains fish",
    price: 18,
    quantity: 1,
    imageSrc: "/library/samples/02.webp",
    width: 1200,
    height: 900,
  },
  {
    id: "baklava",
    name: "Pistachio baklava",
    detail: "Two pieces · contains nuts, gluten",
    price: 7,
    quantity: 2,
    imageSrc: "/library/samples/04.webp",
    width: 1200,
    height: 900,
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [standalone, setStandalone] = useState<boolean | null>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    setStandalone(Boolean(rootRef.current && !rootRef.current.closest("[data-preview-item]")));
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const measure = () => setCompact(root.clientWidth < 500);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .order-review-content [data-order-title] { font-size: 4.8cqw; line-height: 1; }
        .order-review-content [data-order-description] { margin-top: 1cqw; font-size: 3.15cqw; line-height: 1.1; }
        .order-review-content [data-order-close] { width: 8cqw; height: 8cqw; min-width: 32px; min-height: 32px; }
        .order-review-content [data-order-list] { gap: 2cqw; padding: 2.2cqw 4cqw; }
        .order-review-content [data-order-row] { gap: 2.3cqw; margin-top: 0; }
        .order-review-content [data-order-row] + [data-order-row] { margin-top: 2cqw; }
        .order-review-content [data-order-image] { width: 11.5cqw; height: 11.5cqw; }
        .order-review-content [data-order-name] { font-size: 3.9cqw; line-height: 1.05; }
        .order-review-content [data-order-detail] { margin-top: 0.55cqw; font-size: 2.9cqw; line-height: 1.1; }
        .order-review-content [data-order-quantity] { margin-top: 1cqw; gap: 1cqw; font-size: 2.8cqw; }
        .order-review-content [data-order-quantity] button { width: 5.8cqw; height: 5.8cqw; min-width: 24px; min-height: 24px; }
        .order-review-content [data-order-quantity] svg { width: 2.7cqw; height: 2.7cqw; }
        .order-review-content [data-order-price] { font-size: 3.5cqw; line-height: 1; }
        .order-review-content [data-order-row] > div:last-child button { width: 5.8cqw; height: 5.8cqw; min-width: 24px; min-height: 24px; }
        .order-review-content [data-order-footer] { padding: 1.8cqw 4cqw 2.4cqw; font-size: 3.5cqw; }
        .order-review-content [data-order-send] { margin-top: 1.4cqw; min-height: 8cqw; font-size: 3.5cqw; }
        .order-review-content [data-order-undo] { margin: 0 4cqw 1.5cqw; padding: 1cqw 2cqw; font-size: 3cqw; }
        .order-review-content [data-order-undo] button { min-height: 5.5cqw; font-size: 3cqw; }
      `}</style>
      <div className="absolute inset-x-0 bottom-16 top-0 flex flex-col items-center px-[5cqw] pt-[4cqw]">
        <h2 className="display max-w-[13ch] text-center text-[6.2cqw] leading-none">Dinner, ready when you are</h2>
        <div className="mt-[2.5cqw]">
          {container && standalone !== null ? (
            <OrderReview
              key={compact ? "compact" : "full"}
              bottomOffset={64}
              container={container}
              contentClassName="order-review-content max-w-none"
              currency="GBP"
              defaultOpen={standalone}
              description="Table 12 · ready at 19:00"
              items={compact ? items.slice(0, 1) : items}
              title="Pre-order review"
              triggerLabel="Review pre-order"
              whatsappNumber="000 000 0000"
            />
          ) : null}
        </div>
      </div>
      <div ref={setContainer} className="pointer-events-none absolute inset-0 [&_[data-vaul-drawer]]:pointer-events-auto [&_[data-vaul-overlay]]:pointer-events-auto" style={{ transform: "translateZ(0)" }} />
    </div>
  );
}
