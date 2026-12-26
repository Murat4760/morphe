"use client";

import { useState } from "react";
import "./team-picks-row.css";

export type TeamPick = {
  id: string;
  role: string;
  dish: string;
  reason: string;
  photo: {
    src: string;
    alt: string;
  };
};

export type TeamPicksRowProps = {
  picks?: TeamPick[];
  title?: string;
  activeId?: string | null;
  defaultActiveId?: string | null;
  onActiveChange?: (id: string | null) => void;
  className?: string;
};

const fallbackPicks: TeamPick[] = [
  {
    id: "grill",
    role: "Grill",
    dish: "Adana kebab",
    reason: "The mince takes smoke without drying out.",
    photo: {
      src: "/library/samples/03.webp",
      alt: "Adana kebab with rice",
    },
  },
  {
    id: "pastry",
    role: "Pastry",
    dish: "Pistachio baklava",
    reason: "The syrup stays bright, never heavy.",
    photo: {
      src: "/library/samples/04.webp",
      alt: "Two pieces of pistachio baklava",
    },
  },
  {
    id: "floor",
    role: "Floor",
    dish: "Baked fish",
    reason: "Guests ask about it before the bill.",
    photo: {
      src: "/library/samples/02.webp",
      alt: "Baked fish with lemon and tomato",
    },
  },
];

export default function TeamPicksRow({
  picks = fallbackPicks,
  title = "Team picks",
  activeId,
  defaultActiveId,
  onActiveChange,
  className = "",
}: TeamPicksRowProps) {
  const firstId = picks[0]?.id ?? null;
  const [innerActiveId, setInnerActiveId] = useState<string | null>(defaultActiveId ?? firstId);
  const controlled = activeId !== undefined;
  const currentId = controlled ? activeId : innerActiveId;
  const dishes = [...new Set(picks.map((pick) => pick.dish))];
  const activeDish = picks.find((pick) => pick.id === currentId)?.dish ?? null;

  const choose = (id: string) => {
    if (!controlled) setInnerActiveId(id);
    onActiveChange?.(id);
  };

  return (
    <section className={`tpr ${className}`.trim()} aria-label={title}>
      <div className="tpr-safe">
        <div className="tpr-card">
          <header className="tpr-head">
            <h2>{title}</h2>
            <p>one dish each</p>
          </header>

          <div className="tpr-picks">
            {picks.map((pick) => {
              const active = currentId === pick.id;
              return (
                <button
                  aria-pressed={active}
                  className="tpr-pick"
                  data-active={active ? "true" : "false"}
                  key={pick.id}
                  onClick={() => choose(pick.id)}
                  onFocus={() => choose(pick.id)}
                  onMouseEnter={() => choose(pick.id)}
                  type="button"
                >
                  <span className="tpr-photo">
                    <img src={pick.photo.src} alt={pick.photo.alt} width={1200} height={900} draggable={false} decoding="async" />
                  </span>
                  <span className="tpr-copy">
                    <span className="tpr-role">{pick.role}</span>
                    <span className="tpr-reason">“{pick.reason}”</span>
                  </span>
                </button>
              );
            })}
          </div>

          <ul className="tpr-menu" aria-label="Picked dishes">
            {dishes.map((dish) => (
              <li data-active={dish === activeDish ? "true" : "false"} key={dish}>
                <span>{dish}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
