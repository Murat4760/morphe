import type { Category, Item, Slot } from "../library/types";

export declare const LIBRARY_PAGE_SIZE: number;
export declare const FILTER_KEYS: readonly ["q", "category", "slot", "trigger", "weight", "kit", "page"];
export declare const FACET_KEYS: readonly ["category", "slot", "trigger", "weight", "kit"];
export declare const categoryOrder: Category[];
export declare const slotFilterOrder: Slot[];
export declare const triggerOrder: Item["trigger"][];
export declare const weightOrder: Item["weight"][];

export type LibraryFilters = {
  q: string;
  category: string;
  slot: string;
  trigger: string;
  weight: string;
  kit: string;
  page: number;
};

export type FilterableItem = Item & { tags?: string[] };
export type FacetKey = "category" | "slot" | "trigger" | "weight" | "kit";
export type FacetValues = Partial<Record<FacetKey, string[]>>;
export type LibraryFilterOptions = {
  kitNames?: Record<string, string>;
  values?: FacetValues;
};
export type Pagination<T> = {
  pageItems: T[];
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  start: number;
  end: number;
};

export declare function normalizeText(value: unknown): string;
export declare function itemSearchTags(item: FilterableItem): string[];
export declare function searchableText(item: FilterableItem, kitName?: string): string;
export declare function matchesQuery(item: FilterableItem, query: string, kitName?: string): boolean;
export declare function normalizeLibraryFilters(input?: unknown, options?: { values?: FacetValues }): LibraryFilters;
export declare function libraryQueryString(filters: Partial<LibraryFilters>): string;
export declare function libraryUrl(pathname: string, filters: Partial<LibraryFilters>): string;
export declare function filterLibraryItems<T extends FilterableItem>(
  items: T[],
  filters?: Partial<LibraryFilters>,
  options?: LibraryFilterOptions,
): T[];
export declare function facetCounts(
  items: FilterableItem[],
  filters?: Partial<LibraryFilters>,
  options?: LibraryFilterOptions,
): Record<FacetKey, Record<string, number>>;
export declare function paginateItems<T>(rows: T[], page?: number, pageSize?: number): Pagination<T>;
export declare function pageNumbers(current: number, pageCount: number): (number | "gap")[];
