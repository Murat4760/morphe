"use client";

import { useEffect, useId, useState } from "react";

import "./sold-out-state.css";

export type SoldOutImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

type SoldOutDishCardProps = {
  name: string;
  description: string;
  price: string;
  image: SoldOutImage;
  soldOut?: boolean;
  actionLabel?: string;
  soldOutLabel?: string;
  backLabel?: string;
  className?: string;
  onAdd?: () => void;
};

export default function SoldOutDishCard({
  name,
  description,
  price,
  image,
  soldOut = false,
  actionLabel = "Add",
  soldOutLabel = "Sold out today",
  backLabel = "Back tomorrow",
  className = "",
  onAdd,
}: SoldOutDishCardProps) {
  const id = useId();
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), 70);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <article
      className={`sold-out-state ${className}`.trim()}
      data-sold-out={soldOut || undefined}
      data-settled={settled || undefined}
      aria-describedby={soldOut ? `${id}-state` : undefined}
    >
      <div className="sold-out-state__media">
        <img src={image.src} alt={image.alt} width={image.width} height={image.height} />
        {soldOut && (
          <span className="sold-out-state__band" id={`${id}-state`}>
            {soldOutLabel}
          </span>
        )}
      </div>

      <div className="sold-out-state__body">
        <div className="sold-out-state__heading">
          <h3>{name}</h3>
          <p>{price}</p>
        </div>
        <p className="sold-out-state__description">{description}</p>
        <button type="button" className="sold-out-state__action" disabled={soldOut} onClick={soldOut ? undefined : onAdd}>
          {soldOut ? backLabel : actionLabel}
        </button>
      </div>
    </article>
  );
}
