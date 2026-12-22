"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import "./filter-chips.css";

export type MenuFilterTag = {
  value: string;
  label: string;
};

export type MenuFilterDish = {
  name: string;
  price: string;
  tags: readonly string[];
};

export type MenuFilterChipsProps = {
  tags: readonly MenuFilterTag[];
  dishes: readonly MenuFilterDish[];
  selected?: readonly string[];
  defaultSelected?: readonly string[];
  onSelectedChange?: (selected: string[]) => void;
  syncUrl?: boolean;
  clearHref?: string;
  note?: string;
};

const uniqueValidTags = (values: readonly string[], tags: readonly MenuFilterTag[]) => {
  const wanted = new Set(values);
  return tags.map((tag) => tag.value).filter((value) => wanted.has(value));
};

const writeUrlTags = (selected: readonly string[]) => {
  const url = new URL(window.location.href);
  url.searchParams.delete("tag");
  for (const value of selected) url.searchParams.append("tag", value);
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
};

const cssSafeValue = /^[A-Za-z0-9_-]+$/;

const noScriptCss = (tags: readonly MenuFilterTag[], dishes: readonly MenuFilterDish[]) => {
  if (!tags.length || tags.length > 6 || tags.some((tag) => !cssSafeValue.test(tag.value))) return "";
  const inputChecked = (value: string) => `:has(input[value="${value}"]:checked)`;
  const inputClear = (value: string) => `:not(:has(input[value="${value}"]:checked))`;
  const hideRules = tags.map(
    (tag) =>
      `.menu-filter${inputChecked(tag.value)} .menu-filter-dish:not([data-tags~="${tag.value}"]){display:none}`,
  );
  const countRules = [".menu-filter .menu-filter-count-react{display:none}"];
  const emptyRules: string[] = [];
  const combinations = 1 << tags.length;
  for (let mask = 0; mask < combinations; mask += 1) {
    const states = tags.map((tag, index) =>
      mask & (1 << index) ? inputChecked(tag.value) : inputClear(tag.value),
    );
    const required = tags.filter((_, index) => mask & (1 << index));
    const dishMatch = required.length
      ? `.menu-filter-dish${required.map((tag) => `[data-tags~="${tag.value}"]`).join("")}`
      : ".menu-filter-dish";
    const count = dishes.filter((dish) =>
      required.every((tag) => dish.tags.includes(tag.value)),
    ).length;
    emptyRules.push(
      `.menu-filter${states.join("")}:not(:has(${dishMatch})) .menu-filter-empty{display:block}`,
    );
    countRules.push(
      `.menu-filter:not([data-enhanced="true"])${states.join("")} .menu-filter-count-number[data-count="${count}"]{display:inline}`,
    );
  }
  countRules.push(
    ".menu-filter[data-enhanced=\"true\"] .menu-filter-count-number{display:none}",
    ".menu-filter[data-enhanced=\"true\"] .menu-filter-count-react{display:inline}",
  );
  return [...hideRules, ...emptyRules, ...countRules].join("\n");
};

export function MenuFilterChips({
  tags,
  dishes,
  selected,
  defaultSelected = [],
  onSelectedChange,
  syncUrl = true,
  clearHref = "?",
  note,
}: MenuFilterChipsProps) {
  const controlled = selected !== undefined;
  const [innerSelected, setInnerSelected] = useState(() => uniqueValidTags(defaultSelected, tags));
  const [enhanced, setEnhanced] = useState(false);
  const current = controlled ? uniqueValidTags(selected ?? [], tags) : innerSelected;
  const currentSet = useMemo(() => new Set(current), [current]);
  const fallbackCss = useMemo(() => noScriptCss(tags, dishes), [dishes, tags]);

  useEffect(() => {
    setEnhanced(true);
  }, []);

  useEffect(() => {
    if (!syncUrl || controlled || typeof window === "undefined") return;
    const fromUrl = new URLSearchParams(window.location.search).getAll("tag");
    if (fromUrl.length) setInnerSelected(uniqueValidTags(fromUrl, tags));
  }, [controlled, syncUrl, tags]);

  const updateSelected = useCallback(
    (next: readonly string[]) => {
      const clean = uniqueValidTags(next, tags);
      if (!controlled) setInnerSelected(clean);
      onSelectedChange?.(clean);
      if (syncUrl && typeof window !== "undefined") writeUrlTags(clean);
    },
    [controlled, onSelectedChange, syncUrl, tags],
  );

  const dishMatches = useCallback(
    (dish: MenuFilterDish) => current.every((value) => dish.tags.includes(value)),
    [current],
  );
  const matches = useMemo(() => dishes.filter(dishMatches), [dishes, dishMatches]);

  const toggle = (event: ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = event.currentTarget;
    updateSelected(checked ? [...current, value] : current.filter((tag) => tag !== value));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  return (
    <form
      className="menu-filter"
      method="get"
      data-enhanced={enhanced ? "true" : undefined}
      onSubmit={submit}
    >
      {fallbackCss ? <style>{fallbackCss}</style> : null}
      <fieldset className="menu-filter-fieldset">
        <legend className="menu-filter-legend">Filter dishes</legend>
        <div className="mp-chip-row">
          {tags.map((tag) => (
            <label className="mp-chip" key={tag.value}>
              <input
                type="checkbox"
                name="tag"
                value={tag.value}
                checked={currentSet.has(tag.value)}
                onChange={toggle}
              />
              <svg className="mp-chip-check" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2.5 7.5 L5.6 10.4 L11.5 3.8" pathLength="1" />
              </svg>
              {tag.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="menu-filter-head">
        <p className="menu-filter-heading" aria-hidden="true">
          Filter dishes
        </p>
        <div className="menu-filter-footer">
          <p className="menu-filter-count" aria-live="polite">
            <span className="menu-filter-count-react" aria-hidden="true">
              {matches.length}
            </span>
            {Array.from({ length: dishes.length + 1 }, (_, count) => (
              <span className="menu-filter-count-number" data-count={count} aria-hidden="true" key={count}>
                {count}
              </span>
            ))}
            <span aria-hidden="true"> of {dishes.length} dishes</span>
            <span className="menu-filter-sr">
              {matches.length} of {dishes.length} dishes
            </span>
          </p>
          <div className="menu-filter-actions">
            <button className="menu-filter-action" type="submit">
              Apply
            </button>
            <a
              className="menu-filter-action"
              href={clearHref}
              onClick={(event) => {
                event.preventDefault();
                updateSelected([]);
              }}
            >
              Clear all
            </a>
          </div>
        </div>
      </div>
      {note ? <p className="menu-filter-note">{note}</p> : null}
      <div className="menu-filter-results">
        <ul className="menu-filter-dishes">
          {dishes.map((dish) => (
            <li
              className="menu-filter-dish"
              data-match={dishMatches(dish) ? "true" : "false"}
              data-tags={dish.tags.join(" ")}
              key={dish.name}
            >
              <span className="menu-filter-name">{dish.name}</span>
              <span className="menu-filter-price">{dish.price}</span>
            </li>
          ))}
        </ul>
        <p className="menu-filter-empty" role="status">
          No dishes match all selected filters.
        </p>
      </div>
    </form>
  );
}

export default MenuFilterChips;
