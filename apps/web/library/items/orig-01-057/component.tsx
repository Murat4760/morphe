"use client";

import { useId, useState } from "react";
import "./dish-quote-peek.css";

export type DishQuoteDish = {
  id: string;
  name: string;
  detail: string;
  price: string;
  quote: string;
};

export type DishQuotePeekProps = {
  dishes?: DishQuoteDish[];
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null) => void;
  className?: string;
};

const fallbackDishes: DishQuoteDish[] = [
  {
    id: "baked-fish",
    name: "Baked fish",
    detail: "Lemon, caper butter · fish, milk",
    price: "£18",
    quote: "Bright, tender and never heavy.",
  },
  {
    id: "charred-chicken",
    name: "Charred chicken",
    detail: "Thyme, pan juices · celery",
    price: "£16",
    quote: "Crisp edges, soft centre.",
  },
];

export default function DishQuotePeek({
  dishes = fallbackDishes,
  openId,
  defaultOpenId = null,
  onOpenChange,
  className = "",
}: DishQuotePeekProps) {
  const baseId = useId().replace(/:/g, "");
  const [innerOpenId, setInnerOpenId] = useState<string | null>(defaultOpenId);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const controlled = openId !== undefined;
  const currentOpenId = controlled ? openId ?? null : innerOpenId;

  const setOpen = (id: string | null) => {
    if (!controlled) setInnerOpenId(id);
    onOpenChange?.(id);
  };

  const closeUnlessPinned = (id: string) => {
    if (pinnedId !== id) setOpen(null);
  };

  const closePinned = (id: string) => {
    setPinnedId(null);
    setOpen(null);
  };

  return (
    <section className={`dqp ${className}`} aria-label="Dish quotes">
      <div className="dqp-card">
        <div className="dqp-head">
          <p className="dqp-title">Menu notes</p>
          <p className="dqp-hint">guest lines</p>
        </div>
        <ul className="dqp-list">
          {dishes.map((dish) => {
            const open = currentOpenId === dish.id;
            const regionId = `${baseId}-${dish.id}-quote-region`;
            const quoteId = `${baseId}-${dish.id}-quote`;
            return (
              <li
                className="dqp-item"
                data-open={open ? "true" : "false"}
                key={dish.id}
                onMouseEnter={() => setOpen(dish.id)}
                onMouseLeave={() => closeUnlessPinned(dish.id)}
              >
                <div className="dqp-row">
                  <div className="dqp-copy">
                    <p className="dqp-line">
                      <span className="dqp-name">{dish.name}</span>
                      <span className="dqp-price">{dish.price}</span>
                    </p>
                    <p className="dqp-detail">{dish.detail}</p>
                  </div>
                  <button
                    aria-controls={regionId}
                    aria-describedby={quoteId}
                    aria-expanded={open}
                    aria-label={`Show guest quote for ${dish.name}`}
                    className="dqp-mark"
                    onBlur={() => closeUnlessPinned(dish.id)}
                    onClick={() => {
                      if (open && pinnedId === dish.id) closePinned(dish.id);
                      else {
                        setPinnedId(dish.id);
                        setOpen(dish.id);
                      }
                    }}
                    onFocus={() => setOpen(dish.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        event.preventDefault();
                        closePinned(dish.id);
                      }
                    }}
                    type="button"
                  >
                    <span aria-hidden="true">“</span>
                  </button>
                </div>
                <div className="dqp-quote-region" data-open={open ? "true" : "false"} id={regionId}>
                  <div className="dqp-quote-clip">
                    <p className="dqp-quote" id={quoteId}>
                      “{dish.quote}”
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
