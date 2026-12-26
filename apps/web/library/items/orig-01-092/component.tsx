"use client";

import { useMemo, useState } from "react";
import "./leave-out-ingredients.css";

export type IngredientToken = {
  id?: string;
  text: string;
  removable?: boolean;
};

type LeaveOutIngredientsProps = {
  tokens: IngredientToken[];
  dishName?: string;
  price?: string;
  noteTitle?: string;
  excludedIds?: string[];
  defaultExcludedIds?: string[];
  onExcludedChange?: (ids: string[]) => void;
  className?: string;
};

const joinNames = (names: string[]) => {
  if (names.length <= 1) return names.join("");
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
};

export default function LeaveOutIngredients({
  tokens,
  dishName = "House plate",
  price,
  noteTitle = "Kitchen note",
  excludedIds,
  defaultExcludedIds = [],
  onExcludedChange,
  className = "",
}: LeaveOutIngredientsProps) {
  const [innerExcluded, setInnerExcluded] = useState(defaultExcludedIds);
  const current = excludedIds ?? innerExcluded;

  const removable = useMemo(() => {
    const map = new Map<string, string>();
    tokens.forEach((token) => {
      if (token.removable && token.id) map.set(token.id, token.text.trim());
    });
    return map;
  }, [tokens]);

  const setExcluded = (next: string[]) => {
    if (!excludedIds) setInnerExcluded(next);
    onExcludedChange?.(next);
  };

  const toggle = (id: string) => {
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    setExcluded(next);
  };

  const leftOut = current.map((id) => removable.get(id)).filter((name): name is string => Boolean(name));
  const preference = leftOut.length
    ? `Leave out ${joinNames(leftOut)}. Everything else stays in.`
    : "Everything stays in.";

  return (
    <section className={`lio ${className}`} aria-label={`Choose what to leave out of ${dishName}`}>
      <div className="lio-card">
        <div className="lio-head">
          <div>
            <p className="lio-kicker">Tap ingredients to leave out</p>
            <h2 className="lio-title">{dishName}</h2>
          </div>
          {price ? <p className="lio-price">{price}</p> : null}
        </div>

        <p className="lio-sentence">
          {tokens.map((token, index) => {
            const id = token.id;
            if (!token.removable || !id) {
              return <span key={`${token.text}-${index}`}>{token.text}</span>;
            }
            const active = current.includes(id);
            return (
              <button
                key={id}
                type="button"
                className="lio-word"
                data-out={active ? "true" : "false"}
                aria-pressed={active}
                aria-label={`${active ? "Put back" : "Leave out"} ${token.text.trim()}`}
                onClick={() => toggle(id)}
              >
                <span className="lio-word-text">{token.text}</span>
              </button>
            );
          })}
        </p>

        <div className="lio-note" aria-live="polite">
          <p className="lio-note-title">{noteTitle}</p>
          <p className="lio-note-main">{preference}</p>
          <p className="lio-note-small">
            This is a preference, not an allergy note. Please tell the team about any allergy before ordering.
          </p>
        </div>
      </div>
    </section>
  );
}
