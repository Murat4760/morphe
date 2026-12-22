"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { kitNames } from "@/library/index.generated";
import type { Item } from "@/library/types";
import type { Group } from "@/lib/catalog";
import { formatNumberRanges } from "@/lib/number-ranges.mjs";
import {
  LIBRARY_PAGE_SIZE,
  facetCounts,
  filterLibraryItems,
  libraryQueryString,
  libraryUrl,
  normalizeLibraryFilters,
  paginateItems,
  slotFilterOrder,
  triggerOrder,
  weightOrder,
  type LibraryFilters,
} from "@/lib/library-filter.mjs";
import LibraryCard from "./LibraryCard";
import LibraryFilterPanel from "./LibraryFilterPanel";
import LibraryPagination from "./LibraryPagination";

const cleanFilters = (filters: Partial<LibraryFilters>): LibraryFilters => normalizeLibraryFilters(filters);

function kitChoices(items: Item[]) {
  return [...new Set(items.map((item) => item.kit))].sort((a, b) => {
    const byName = (kitNames[a] ?? a).localeCompare(kitNames[b] ?? b);
    return byName || a.localeCompare(b);
  });
}

function sameFilters(a: LibraryFilters, b: LibraryFilters) {
  return (
    a.q === b.q &&
    a.category === b.category &&
    a.slot === b.slot &&
    a.trigger === b.trigger &&
    a.weight === b.weight &&
    a.kit === b.kit &&
    a.page === b.page
  );
}

function consumeWrittenUrl(pending: string[], key: string) {
  const index = pending.indexOf(key);
  if (index === -1) return false;
  pending.splice(0, index + 1);
  return true;
}

function Browser({ items, groups }: { items: Item[]; groups: Group[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const kits = useMemo(() => kitChoices(items), [items]);
  const values = useMemo(
    () => ({
      category: groups.map((group) => group.category),
      slot: slotFilterOrder,
      trigger: triggerOrder,
      weight: weightOrder,
      kit: kits,
    }),
    [groups, kits],
  );
  const [filters, setFilters] = useState(() => normalizeLibraryFilters(searchParams, { values }));
  const filtersRef = useRef(filters);
  const writtenUrls = useRef<string[]>([]);

  useEffect(() => {
    const key = searchParams.toString();
    if (consumeWrittenUrl(writtenUrls.current, key)) return;
    writtenUrls.current = [];
    const next = normalizeLibraryFilters(searchParams, { values });
    if (!sameFilters(next, filtersRef.current)) {
      filtersRef.current = next;
      setFilters(next);
    }
  }, [searchParams, values]);

  const options = useMemo(() => ({ kitNames, values }), [values]);
  const filtered = useMemo(() => filterLibraryItems(items, filters, options), [items, filters, options]);
  const counts = useMemo(() => facetCounts(items, filters, options), [items, filters, options]);
  const pagination = useMemo(
    () => paginateItems(filtered, filters.page, LIBRARY_PAGE_SIZE),
    [filtered, filters.page],
  );
  const allCategoryCount = Object.values(counts.category).reduce((total, count) => total + count, 0);
  const chosenGroup = groups.find((group) => group.category === filters.category);
  const missingGroupText =
    chosenGroup && !items.some((item) => item.category === chosenGroup.category)
      ? `${
          chosenGroup.contiguous ? `Forms ${chosenGroup.from} to ${chosenGroup.to}` : `Forms ${formatNumberRanges(chosenGroup.ranges)}`
        } are not here yet.`
      : "";
  const hasActiveFilters = Boolean(
    filters.q || filters.category || filters.slot || filters.trigger || filters.weight || filters.kit,
  );

  const commitFilters = (next: LibraryFilters, method: "pushState" | "replaceState") => {
    filtersRef.current = next;
    setFilters(next);
    writtenUrls.current.push(libraryQueryString(next));
    window.history[method](null, "", libraryUrl(pathname, next));
  };

  const emitFilters = (patch: Partial<LibraryFilters>) => {
    commitFilters(cleanFilters({ ...filtersRef.current, ...patch, page: patch.page ?? 1 }), "replaceState");
  };

  const updateQuery = (value: string) => {
    emitFilters({ q: value });
  };

  const updateFilter = (key: "category" | "slot" | "trigger" | "weight" | "kit", value: string) => {
    emitFilters({ [key]: value });
  };

  const openPage = (page: number) => {
    commitFilters(cleanFilters({ ...filtersRef.current, page }), "pushState");
    window.scrollTo(0, 0);
  };

  const clearAll = () => {
    commitFilters(cleanFilters({}), "replaceState");
  };

  const hrefForPage = (page: number) => libraryUrl(pathname, { ...filters, page });

  return (
    <div>
      <LibraryFilterPanel
        query={filters.q}
        filters={filters}
        counts={counts}
        groups={groups}
        values={values}
        kitNames={kitNames}
        allCategoryCount={allCategoryCount}
        hasActiveFilters={hasActiveFilters}
        onQueryChange={updateQuery}
        onFilterChange={updateFilter}
        onClear={clearAll}
      />

      <p className="mt-4 text-m-15 font-semibold sm:mt-8" role="status" aria-live="polite" aria-atomic="true">
        {filtered.length} of {items.length} components
        {filtered.length > 0 && (
          <>
            , showing <span className="m-num font-normal">{pagination.start}</span> to{" "}
            <span className="m-num font-normal">{pagination.end}</span>
          </>
        )}
      </p>

      <div id="library-results" className="mt-3 grid gap-x-8 gap-y-12 sm:mt-4 sm:grid-cols-2 xl:grid-cols-3" data-library-grid>
        {pagination.pageItems.map((item) => (
          <LibraryCard key={item.id} item={item} />
        ))}
      </div>

      <LibraryPagination page={pagination.page} pageCount={pagination.pageCount} hrefForPage={hrefForPage} onPage={openPage} />

      {filtered.length === 0 && (
        <div className="m-note mt-2 grid max-w-[34rem] justify-items-start gap-3 p-5">
          <p className="text-m-17">
            No components match these filters.
            {missingGroupText && <> {missingGroupText}</>}
          </p>
          {hasActiveFilters && (
            <button type="button" className="m-btn m-btn-quiet" onClick={clearAll}>
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function LibraryBrowser({ items, groups }: { items: Item[]; groups: Group[] }) {
  return (
    <Suspense fallback={<p className="text-m-15 text-m-muted">Loading library filters</p>}>
      <Browser items={items} groups={groups} />
    </Suspense>
  );
}
