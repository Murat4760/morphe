import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

import "./show-on-parent.css";

export interface HoverDishAction {
  readonly label: ReactNode;
  readonly ariaLabel?: string;
  readonly onClick?: () => void;
}

export interface HoverDish {
  readonly name: ReactNode;
  readonly detail?: ReactNode;
  readonly price?: ReactNode;
  readonly actions: readonly HoverDishAction[];
}

export function HoverDishRow({
  dish,
  className,
  ...props
}: ComponentProps<"article"> & { dish: HoverDish }) {
  return (
    <article
      tabIndex={0}
      className={cn("hover-dish-row", className)}
      {...props}
    >
      <div className="hover-dish-copy">
        <div className="hover-dish-heading">
          <h3>{dish.name}</h3>
          {dish.price ? <span>{dish.price}</span> : null}
        </div>
        {dish.detail ? <p>{dish.detail}</p> : null}
      </div>
      <div className="show-on-parent-hover hover-dish-actions">
        {dish.actions.map((action, index) => (
          <button
            key={index}
            type="button"
            aria-label={action.ariaLabel}
            onClick={action.onClick}
          >
            {action.label}
          </button>
        ))}
      </div>
    </article>
  );
}

export function HoverDishRows({
  dishes,
  className,
  ...props
}: ComponentProps<"div"> & { dishes: readonly HoverDish[] }) {
  return (
    <div className={cn("hover-dish-rows", className)} {...props}>
      {dishes.map((dish, index) => (
        <HoverDishRow key={index} dish={dish} />
      ))}
    </div>
  );
}
