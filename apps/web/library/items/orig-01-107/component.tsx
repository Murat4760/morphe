"use client";

import { useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";

import "./meal-deal-builder.css";

export type MealDealOption = {
  id: string;
  label: string;
  price: number;
  soldOut?: boolean;
};

export type MealDealGroup = {
  id: string;
  label: string;
  options: MealDealOption[];
};

export type MealDealSelection = Record<string, string | undefined>;

type MealDealBuilderProps = {
  groups: MealDealGroup[];
  dealPrice: number;
  currency?: string;
  locale?: string;
  selection?: MealDealSelection;
  defaultSelection?: MealDealSelection;
  onSelectionChange?: (selection: MealDealSelection) => void;
  className?: string;
};

function useFullMotion(rootRef: RefObject<HTMLElement | null>) {
  const [fullMotion, setFullMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setFullMotion(Boolean(!query.matches || rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return fullMotion;
}

function cleanSelection(selection: MealDealSelection | undefined) {
  const clean: MealDealSelection = {};
  for (const [group, option] of Object.entries(selection ?? {})) {
    if (option) clean[group] = option;
  }
  return clean;
}

export default function MealDealBuilder({
  groups,
  dealPrice,
  currency = "GBP",
  locale = "en-GB",
  selection,
  defaultSelection,
  onSelectionChange,
  className = "",
}: MealDealBuilderProps) {
  const reactId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLElement>(null);
  const fullMotion = useFullMotion(rootRef);
  const controlled = selection !== undefined;
  const [internalSelection, setInternalSelection] = useState(() => cleanSelection(defaultSelection));
  const currentSelection = cleanSelection(controlled ? selection : internalSelection);

  const money = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [currency, locale],
  );

  const optionByGroup = useMemo(() => {
    const map = new Map<string, Map<string, MealDealOption>>();
    for (const group of groups) {
      map.set(
        group.id,
        new Map(group.options.map((option) => [option.id, option])),
      );
    }
    return map;
  }, [groups]);

  const selectedOptions = groups
    .map((group) => {
      const optionId = currentSelection[group.id];
      const option = optionId ? optionByGroup.get(group.id)?.get(optionId) : undefined;
      return option ? { group, option } : null;
    })
    .filter((entry): entry is { group: MealDealGroup; option: MealDealOption } => Boolean(entry));

  const complete = groups.length > 0 && selectedOptions.length === groups.length;
  const regularTotal = selectedOptions.reduce((total, entry) => total + entry.option.price, 0);
  const shownTotal = complete ? dealPrice : regularTotal;
  const saving = Math.max(0, regularTotal - dealPrice);
  const missing = groups.length - selectedOptions.length;
  const summary = complete
    ? `Deal price ${money.format(dealPrice)}. You save ${money.format(saving)}.`
    : missing === groups.length
      ? "Choose a main, a side and a drink."
      : `${missing} ${missing === 1 ? "choice" : "choices"} to go.`;
  const headline = complete
    ? `Deal on · save ${money.format(saving)}`
    : missing === groups.length
      ? "Build the deal"
      : `${missing} to go`;

  const choose = (groupId: string, optionId: string) => {
    const option = optionByGroup.get(groupId)?.get(optionId);
    if (!option || option.soldOut) return;
    const next = { ...currentSelection, [groupId]: optionId };
    if (!controlled) setInternalSelection(next);
    onSelectionChange?.(next);
  };

  return (
    <section
      ref={rootRef}
      className={`mdb ${className}`.trim()}
      data-motion={fullMotion ? "full" : "reduced"}
      aria-label="Meal deal builder"
    >
      <div className="mdb-shell">
        <header className="mdb-head">
          <div className="mdb-title">
            <span>Lunch tray</span>
            <strong>{headline}</strong>
          </div>
          <div className="mdb-price" data-complete={complete}>
            <span>{complete ? "Deal" : "Total"}</span>
            <strong>{money.format(shownTotal)}</strong>
          </div>
        </header>
        <p className="mdb-sr-only" aria-live="polite">
          {summary}
        </p>

        <div className="mdb-tray" aria-label="Tray choices">
          {groups.map((group) => {
            const selectedId = currentSelection[group.id];
            const selected = selectedId ? optionByGroup.get(group.id)?.get(selectedId) : undefined;
            return (
              <fieldset className="mdb-row" key={group.id}>
                <legend className="mdb-sr-only">Choose a {group.label.toLowerCase()}</legend>
                <div className="mdb-slot" data-filled={Boolean(selected)}>
                  <span className="mdb-slot-label">{group.label}</span>
                  <span className="mdb-token" key={selected?.id ?? "empty"}>
                    {selected ? selected.label : "Empty"}
                  </span>
                </div>
                <div className="mdb-options">
                  {group.options.map((option) => {
                    const inputId = `mdb-${reactId}-${group.id}-${option.id}`;
                    const checked = selectedId === option.id;
                    return (
                      <label
                        className="mdb-choice"
                        data-checked={checked}
                        data-sold-out={Boolean(option.soldOut)}
                        htmlFor={inputId}
                        key={option.id}
                      >
                        <input
                          checked={checked}
                          disabled={Boolean(option.soldOut)}
                          id={inputId}
                          name={`mdb-${reactId}-${group.id}`}
                          onChange={() => choose(group.id, option.id)}
                          type="radio"
                        />
                        <span className="mdb-choice-copy">
                          <span className="mdb-choice-name">{option.label}</span>
                          <span className="mdb-choice-meta">
                            {option.soldOut ? "Sold out" : money.format(option.price)}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>
      </div>
    </section>
  );
}
