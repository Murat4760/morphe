"use client";

import { useId, useState } from "react";

import "./press-clipping-card.css";

export type PressClippingCardProps = {
  quote: string;
  paragraph: string;
  month: string;
  source?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

export default function PressClippingCard({
  quote,
  paragraph,
  month,
  source = "city food column, spring",
  defaultOpen = false,
  open,
  onOpenChange,
  className = "",
}: PressClippingCardProps) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const isOpen = open ?? innerOpen;
  const panelId = `${useId().replace(/[^a-zA-Z0-9]/g, "")}-paragraph`;

  const setOpen = (next: boolean) => {
    if (open === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };

  return (
    <article className={`pclip ${className}`.trim()} data-open={isOpen ? "true" : "false"}>
      <div className="pclip__paper">
        <div className="pclip__topline">
          <div className="pclip__sourceBlock">
            <p className="pclip__month">{month}</p>
            <p className="pclip__source">{source}</p>
          </div>
          <button
            type="button"
            className="pclip__button"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => setOpen(!isOpen)}
          >
            {isOpen ? "Fold" : "Unfold"}
          </button>
        </div>

        <blockquote className="pclip__quote">
          <p>“{quote}”</p>
        </blockquote>

        <div className="pclip__fold" id={panelId} aria-hidden={!isOpen}>
          <div className="pclip__foldClip">
            <div className="pclip__sheet">
              <span className="pclip__foldline" aria-hidden="true" />
              <p>{paragraph}</p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
