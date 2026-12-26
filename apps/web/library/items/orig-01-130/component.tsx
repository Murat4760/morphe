"use client";

import { useId, useMemo, useRef, useState } from "react";

import "./no-match-dish-helper.css";

export type NoMatchDish = {
  name: string;
  detail?: string;
  tags?: string[];
};

export type NoMatchFilter = {
  id: string;
  label: string;
  clearLabel?: string;
};

type NoMatchDishHelperProps = {
  dishes: NoMatchDish[];
  filters?: NoMatchFilter[];
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  activeFilters?: string[];
  defaultActiveFilters?: string[];
  onClearFilter?: (filterId: string) => void;
  className?: string;
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function editDistance(a: string, b: string) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let row = 1; row <= a.length; row += 1) {
    const current = [row];
    for (let column = 1; column <= b.length; column += 1) {
      current[column] = Math.min(
        previous[column] + 1,
        current[column - 1] + 1,
        previous[column - 1] + (a[row - 1] === b[column - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

function spellingDistance(query: string, dishName: string) {
  const normalizedQuery = normalize(query);
  if (normalizedQuery.length < 3) return Number.POSITIVE_INFINITY;
  const words = normalize(dishName).split(" ").filter(Boolean);
  let best = Number.POSITIVE_INFINITY;

  for (let length = 1; length <= Math.min(3, words.length); length += 1) {
    for (let start = 0; start + length <= words.length; start += 1) {
      const candidate = words.slice(start, start + length).join(" ");
      best = Math.min(best, editDistance(normalizedQuery, candidate));
      best = Math.min(best, editDistance(normalizedQuery.replace(/\s/g, ""), candidate.replace(/\s/g, "")));
    }
  }
  return best;
}

function allowedDistance(query: string) {
  const length = normalize(query).length;
  if (length <= 4) return 1;
  if (length <= 7) return 2;
  return 3;
}

function dishPassesQuery(dish: NoMatchDish, normalizedQuery: string) {
  if (!normalizedQuery) return true;
  const text = normalize(`${dish.name} ${dish.detail ?? ""}`);
  return normalizedQuery.split(" ").every((part) => text.includes(part));
}

function dishPassesFilters(dish: NoMatchDish, filterIds: string[]) {
  const tags = dish.tags ?? [];
  return filterIds.every((filterId) => tags.includes(filterId));
}

export default function NoMatchDishHelper({
  dishes,
  filters = [],
  query,
  defaultQuery = "",
  onQueryChange,
  activeFilters,
  defaultActiveFilters = [],
  onClearFilter,
  className = "",
}: NoMatchDishHelperProps) {
  const baseId = useId().replace(/:/g, "");
  const inputRef = useRef<HTMLInputElement>(null);
  const [innerQuery, setInnerQuery] = useState(defaultQuery);
  const [innerFilters, setInnerFilters] = useState(defaultActiveFilters);
  const currentQuery = query ?? innerQuery;
  const currentFilters = activeFilters ?? innerFilters;
  const validFilters = useMemo(() => {
    const known = new Set(filters.map((filter) => filter.id));
    return currentFilters.filter((filterId, index) => known.has(filterId) && currentFilters.indexOf(filterId) === index);
  }, [filters, currentFilters]);
  const filterById = useMemo(() => new Map(filters.map((filter) => [filter.id, filter])), [filters]);
  const normalizedQuery = normalize(currentQuery);

  const exactMatches = useMemo(
    () => dishes.filter((dish) => dishPassesQuery(dish, normalizedQuery)),
    [dishes, normalizedQuery],
  );
  const visibleResults = useMemo(
    () => exactMatches.filter((dish) => dishPassesFilters(dish, validFilters)),
    [exactMatches, validFilters],
  );
  const suggestions = useMemo(() => {
    if (!normalizedQuery) return [];
    const limit = allowedDistance(currentQuery);
    return dishes
      .map((dish) => ({ dish, distance: spellingDistance(currentQuery, dish.name) }))
      .filter((entry) => entry.distance > 0 && entry.distance <= limit)
      .sort((a, b) => a.distance - b.distance || a.dish.name.localeCompare(b.dish.name))
      .slice(0, 2)
      .map((entry) => entry.dish);
  }, [currentQuery, dishes, normalizedQuery]);

  const hidingFilters = useMemo(() => {
    const possibleDishes = new Set<NoMatchDish>([...exactMatches, ...suggestions]);
    if (!possibleDishes.size) return [];
    return validFilters.filter((filterId) => {
      const otherFilters = validFilters.filter((otherId) => otherId !== filterId);
      return [...possibleDishes].some(
        (dish) => dishPassesFilters(dish, otherFilters) && !(dish.tags ?? []).includes(filterId),
      );
    });
  }, [exactMatches, suggestions, validFilters]);

  const setQuery = (nextQuery: string) => {
    if (query === undefined) setInnerQuery(nextQuery);
    onQueryChange?.(nextQuery);
  };

  const focusInput = () => {
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const useSuggestion = (dish: NoMatchDish) => {
    setQuery(dish.name);
    focusInput();
  };

  const clearFilter = (filterId: string) => {
    if (activeFilters === undefined) setInnerFilters((active) => active.filter((entry) => entry !== filterId));
    onClearFilter?.(filterId);
    focusInput();
  };

  const count = visibleResults.length;
  const countText = `${count} ${count === 1 ? "dish" : "dishes"} found`;
  const statusId = `${baseId}-status`;
  const emptySignature = `${suggestions.map((dish) => dish.name).join("|")}:${hidingFilters.join("|")}`;

  return (
    <section className={`nmh ${className}`.trim()} aria-label="Dish search">
      <div className="nmh-card">
        <div className="nmh-head">
          <label className="nmh-label" htmlFor={`${baseId}-input`}>
            Dish search
          </label>
          <p className="nmh-count" id={statusId} role="status">
            {countText}
          </p>
        </div>

        <input
          ref={inputRef}
          aria-describedby={statusId}
          autoComplete="off"
          className="nmh-input"
          enterKeyHint="search"
          id={`${baseId}-input`}
          inputMode="search"
          name="dish-search"
          onChange={(changeEvent) => setQuery(changeEvent.target.value)}
          placeholder="Try lentil…"
          spellCheck={false}
          type="search"
          value={currentQuery}
        />

        {count > 0 ? (
          <div className="nmh-state nmh-results" key="results">
            <p className="nmh-message">Matching dishes</p>
            <ul className="nmh-result-list">
              {visibleResults.slice(0, 2).map((dish) => (
                <li key={dish.name}>
                  <span>{dish.name}</span>
                  {dish.detail && <small>{dish.detail}</small>}
                </li>
              ))}
            </ul>
            {count > 2 && <p className="nmh-more">{count - 2} more hidden by this small preview.</p>}
          </div>
        ) : (
          <div className="nmh-state" key={`empty-${emptySignature}`}>
            <p className="nmh-message">
              {dishes.length ? `No dishes match “${currentQuery}”.` : "No dishes are listed."}
            </p>
            {(suggestions.length > 0 || hidingFilters.length > 0) && (
              <div className="nmh-actions" aria-label="Search fixes">
                {suggestions.map((dish) => (
                  <button className="nmh-action" key={dish.name} onClick={() => useSuggestion(dish)} type="button">
                    Use {dish.name}
                  </button>
                ))}
                {hidingFilters.map((filterId) => {
                  const filter = filterById.get(filterId);
                  if (!filter) return null;
                  return (
                    <button className="nmh-action nmh-action-clear" key={filterId} onClick={() => clearFilter(filterId)} type="button">
                      Clear {filter.clearLabel ?? filter.label}
                    </button>
                  );
                })}
              </div>
            )}
            {suggestions.length === 0 && hidingFilters.length === 0 && dishes.length > 0 && (
              <p className="nmh-hint">Try a shorter dish name.</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
