import { useReducedMotion } from "motion/react";
import { AnimatedBackground } from "@/library/items/ui-01-008/component";
import { weightLabel } from "@/library/display";
import type { FacetKey, FacetValues, LibraryFilters } from "@/lib/library-filter.mjs";
import type { Group } from "@/lib/catalog";

const title = (value: string) => (value === "3d" ? "3D" : value.charAt(0).toUpperCase() + value.slice(1));
type SelectKey = "slot" | "trigger" | "weight" | "kit";
type Counts = Record<FacetKey, Record<string, number>>;

function SelectFilter({
  id,
  label,
  value,
  options,
  counts,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  counts: Record<string, number>;
  onChange: (value: string) => void;
}) {
  return (
    <label className="m-label" htmlFor={id}>
      {label}
      <select id={id} name={id} className="m-field pr-8" value={value} onChange={(event) => onChange(event.target.value)} aria-controls="library-results">
        <option value="">All</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label} ({counts[option.value] ?? 0})
          </option>
        ))}
      </select>
    </label>
  );
}

function categoryButton(id: string, pressed: boolean, label: string, count: number, range?: [number, number]) {
  return (
    <button key={id} type="button" data-id={id} className="m-tab" aria-pressed={pressed} aria-controls="library-results">
      {label}
      {range && (
        <>
          <span className="m-tab-range ml-2" aria-hidden="true">
            {range[0]}–{range[1]}
          </span>
          <span className="sr-only">
            , forms {range[0]} to {range[1]},
          </span>
        </>
      )}
      <span className="m-tab-count ml-2" aria-hidden="true">
        {count}
      </span>
      <span className="sr-only">
        , {count} match{count === 1 ? "" : "es"}
      </span>
    </button>
  );
}

export default function LibraryFilterPanel({
  query,
  filters,
  counts,
  groups,
  values,
  kitNames,
  allCategoryCount,
  hasActiveFilters,
  onQueryChange,
  onFilterChange,
  onClear,
}: {
  query: string;
  filters: LibraryFilters;
  counts: Counts;
  groups: Group[];
  values: FacetValues;
  kitNames: Record<string, string>;
  allCategoryCount: number;
  hasActiveFilters: boolean;
  onQueryChange: (value: string) => void;
  onFilterChange: (key: SelectKey | "category", value: string) => void;
  onClear: () => void;
}) {
  const reduce = useReducedMotion();
  const selectProps = (key: SelectKey, label: string, options: { value: string; label: string }[]) => ({
    id: key,
    label,
    value: filters[key],
    options,
    counts: counts[key],
    onChange: (value: string) => onFilterChange(key, value),
  });

  return (
    <div role="search" aria-label="Library filters" className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,1.35fr)_repeat(4,minmax(0,1fr))] lg:gap-4">
        <label className="m-label col-span-2 lg:col-span-1" htmlFor="library-search">
          Search
          <input
            id="library-search"
            name="q"
            className="m-field"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Name, kit, slot or tag"
            aria-controls="library-results"
          />
        </label>
        <SelectFilter
          {...selectProps(
            "slot",
            "Slot",
            (values.slot ?? []).map((slot) => ({ value: slot, label: title(slot) })),
          )}
        />
        <SelectFilter
          {...selectProps(
            "trigger",
            "Trigger",
            (values.trigger ?? []).map((trigger) => ({ value: trigger, label: title(trigger) })),
          )}
        />
        <SelectFilter
          {...selectProps(
            "weight",
            "Weight",
            (values.weight ?? []).map((weight) => ({ value: weight, label: weightLabel(weight as Parameters<typeof weightLabel>[0]) })),
          )}
        />
        <SelectFilter
          {...selectProps(
            "kit",
            "Kit",
            (values.kit ?? []).map((kit) => ({ value: kit, label: `${kit} ${kitNames[kit] ?? ""}`.trim() })),
          )}
        />
      </div>

      <div className="min-w-0">
        <p id="category-label" className="m-label">
          Category
        </p>
        <div
          role="group"
          aria-labelledby="category-label"
          className="m-scroll relative -mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          <AnimatedBackground
            defaultValue={filters.category || "all"}
            onValueChange={(id) => onFilterChange("category", id && id !== "all" ? id : "")}
            className="rounded-[4px] bg-m-ink"
            transition={{ duration: reduce ? 0 : 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            {[
              categoryButton("all", !filters.category, "All", allCategoryCount),
              ...groups.map((group) =>
                categoryButton(
                  group.category,
                  filters.category === group.category,
                  title(group.category),
                  counts.category[group.category] ?? 0,
                  group.contiguous ? [group.from, group.to] : undefined,
                ),
              ),
            ]}
          </AnimatedBackground>
        </div>
      </div>

      {hasActiveFilters && (
        <div>
          <button type="button" className="m-btn m-btn-quiet" onClick={onClear}>
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
