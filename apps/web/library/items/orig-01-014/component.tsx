"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import "./dish-tally.css";

export type DishMention = {
  id: string;
  dish: string;
  count: number;
  quotes: string[];
};

export type MentionedDishesTallyProps = {
  entries: DishMention[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  title?: string;
  label?: string;
};

function quoteWithDishMarked(quote: string, dish: string): ReactNode {
  const needle = dish.toLowerCase();
  if (!needle) return quote;
  const lower = quote.toLowerCase();
  const parts: ReactNode[] = [];
  let cursor = 0;
  let key = 0;

  while (cursor < quote.length) {
    const found = lower.indexOf(needle, cursor);
    if (found === -1) {
      parts.push(quote.slice(cursor));
      break;
    }
    if (found > cursor) parts.push(quote.slice(cursor, found));
    const end = found + dish.length;
    parts.push(<mark key={`mark-${key}`}>{quote.slice(found, end)}</mark>);
    key += 1;
    cursor = end;
  }
  return parts;
}

export default function MentionedDishesTally({
  entries,
  value,
  defaultValue,
  onValueChange,
  title = "Named in reviews",
  label = "Sample review tally",
}: MentionedDishesTallyProps) {
  const groupName = useId();
  const firstId = entries[0]?.id ?? "";
  const [internalValue, setInternalValue] = useState(defaultValue ?? firstId);
  const selectedId = value ?? internalValue;
  const selected = entries.find((entry) => entry.id === selectedId) ?? entries[0];
  const maxCount = useMemo(() => Math.max(1, ...entries.map((entry) => entry.count)), [entries]);

  const choose = (id: string) => {
    if (value === undefined) setInternalValue(id);
    onValueChange?.(id);
  };

  if (!entries.length || !selected) {
    return (
      <section className="mdt" aria-label={title}>
        <div className="mdt-card mdt-empty">No review tally yet.</div>
      </section>
    );
  }

  return (
    <section className="mdt" aria-label={title}>
      <div className="mdt-card">
        <div className="mdt-head">
          <div>
            <p className="mdt-label">{label}</p>
            <h2 className="mdt-title">{title}</h2>
          </div>
          <span className="mdt-total">{entries.reduce((sum, entry) => sum + entry.count, 0)} mentions</span>
        </div>

        <div className="mdt-options" role="radiogroup" aria-label="Choose a dish">
          {entries.map((entry) => {
            const active = entry.id === selected.id;
            return (
              <label className="mdt-option" data-active={active} key={entry.id}>
                <input
                  type="radio"
                  name={groupName}
                  value={entry.id}
                  checked={active}
                  onChange={() => choose(entry.id)}
                />
                <span className="mdt-count">{entry.count}</span>
                <span className="mdt-dish">{entry.dish}</span>
                <span className="mdt-meter" aria-hidden="true">
                  <span style={{ transform: `scaleX(${Math.max(0, Math.min(1, entry.count / maxCount))})` }} />
                </span>
              </label>
            );
          })}
        </div>

        <div className="mdt-quotes" key={selected.id}>
          <p className="mdt-quote-title">
            {selected.count} sample review{selected.count === 1 ? "" : "s"} name{selected.count === 1 ? "s" : ""} it
          </p>
          <ul>
            {selected.quotes.map((quote) => (
              <li key={quote}>{quoteWithDishMarked(quote, selected.dish)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
