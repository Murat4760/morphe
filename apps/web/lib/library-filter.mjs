export const LIBRARY_PAGE_SIZE = 48;
export const FILTER_KEYS = ["q", "category", "slot", "trigger", "weight", "kit", "page"];
export const FACET_KEYS = ["category", "slot", "trigger", "weight", "kit"];
export const categoryOrder = ["text", "background", "gallery", "menu", "nav", "proof", "booking", "status", "info", "3d"];
export const slotFilterOrder = [
  "hero",
  "menu",
  "gallery",
  "reviews",
  "booking",
  "location",
  "nav",
  "footer",
  "button",
  "background",
  "text",
  "wrapper",
];
export const triggerOrder = ["loop", "load", "scroll", "hover", "click"];
export const weightOrder = ["light", "medium", "webgl"];

const MAX_QUERY_LENGTH = 200;
const STATIC_VALUES = {
  category: categoryOrder,
  slot: slotFilterOrder,
  trigger: triggerOrder,
  weight: weightOrder,
};

const TAG_STOP_WORDS = new Set([
  "about",
  "after",
  "against",
  "also",
  "and",
  "any",
  "are",
  "because",
  "before",
  "but",
  "can",
  "component",
  "components",
  "could",
  "demo",
  "demos",
  "for",
  "from",
  "good",
  "how",
  "inside",
  "into",
  "item",
  "items",
  "its",
  "keep",
  "keeping",
  "large",
  "less",
  "long",
  "more",
  "not",
  "off",
  "once",
  "one",
  "only",
  "out",
  "outside",
  "over",
  "page",
  "pages",
  "per",
  "restaurant",
  "should",
  "short",
  "site",
  "sites",
  "small",
  "src",
  "ts",
  "tsx",
  "jsx",
  "js",
  "css",
  "index",
  "than",
  "that",
  "the",
  "their",
  "them",
  "then",
  "they",
  "this",
  "through",
  "two",
  "under",
  "use",
  "used",
  "using",
  "what",
  "when",
  "where",
  "which",
  "while",
  "who",
  "whose",
  "why",
  "with",
  "without",
  "would",
]);

export function normalizeText(value) {
  return String(value ?? "")
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function searchTerms(value) {
  return normalizeText(value).split(" ").filter(Boolean);
}

function significantWords(value) {
  return searchTerms(value).filter((word) => (word.length >= 3 || /\d/.test(word)) && !TAG_STOP_WORDS.has(word));
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

export function itemSearchTags(item) {
  const explicit = Array.isArray(item.tags) ? item.tags.map((tag) => normalizeText(tag)) : [];
  const goodFor = significantWords(item.goodFor);
  const source = significantWords(item.source?.path ?? "");
  const hero = item.heroEffect ? ["hero", "effect"] : [];
  return unique([...explicit, ...goodFor, ...source, ...hero]);
}

export function searchableText(item, kitName = "") {
  return normalizeText(
    [
      item.id,
      item.name,
      item.kit,
      kitName,
      item.category,
      item.licence,
      ...(Array.isArray(item.slots) ? item.slots : []),
      ...itemSearchTags(item),
    ].join(" "),
  );
}

const searchableTextCache = new WeakMap();

function cachedSearchableText(item, kitName = "") {
  let perItem = searchableTextCache.get(item);
  if (!perItem) {
    perItem = new Map();
    searchableTextCache.set(item, perItem);
  }
  if (!perItem.has(kitName)) perItem.set(kitName, searchableText(item, kitName));
  return perItem.get(kitName);
}

function matchesPreparedQuery(item, terms, kitName = "") {
  if (terms.length === 0) return true;
  const haystack = cachedSearchableText(item, kitName);
  return terms.every((term) => haystack.includes(term));
}

export function matchesQuery(item, query, kitName = "") {
  return matchesPreparedQuery(item, searchTerms(query), kitName);
}

function valueFrom(input, key) {
  if (!input) return "";
  const value = typeof input.get === "function" ? input.get(key) : input[key];
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function cleanQuery(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH);
}

function cleanChoice(value, allowed) {
  const clean = String(value ?? "").trim();
  if (!clean) return "";
  if (!Array.isArray(allowed) || allowed.length === 0) return clean;
  return allowed.find((choice) => choice.toLowerCase() === clean.toLowerCase()) ?? "";
}

function cleanPage(value) {
  const page = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(page) && page > 0 ? Math.min(page, 9999) : 1;
}

export function normalizeLibraryFilters(input = {}, options = {}) {
  const values = { ...STATIC_VALUES, ...(options.values ?? {}) };
  return {
    q: cleanQuery(valueFrom(input, "q")),
    category: cleanChoice(valueFrom(input, "category"), values.category),
    slot: cleanChoice(valueFrom(input, "slot"), values.slot),
    trigger: cleanChoice(valueFrom(input, "trigger"), values.trigger),
    weight: cleanChoice(valueFrom(input, "weight"), values.weight),
    kit: cleanChoice(valueFrom(input, "kit"), values.kit),
    page: cleanPage(valueFrom(input, "page")),
  };
}

export function libraryQueryString(filters) {
  const clean = normalizeLibraryFilters(filters);
  const params = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    if (key === "page") {
      if (clean.page > 1) params.set(key, String(clean.page));
    } else if (clean[key]) {
      params.set(key, clean[key]);
    }
  }
  return params.toString();
}

export function libraryUrl(pathname, filters) {
  const query = libraryQueryString(filters);
  return query ? `${pathname}?${query}` : pathname;
}

function matchesLibraryFilters(item, filters, options, except = "", terms = searchTerms(filters.q)) {
  if (except !== "category" && filters.category && item.category !== filters.category) return false;
  if (except !== "slot" && filters.slot && !(Array.isArray(item.slots) && item.slots.includes(filters.slot))) return false;
  if (except !== "trigger" && filters.trigger && item.trigger !== filters.trigger) return false;
  if (except !== "weight" && filters.weight && item.weight !== filters.weight) return false;
  if (except !== "kit" && filters.kit && item.kit !== filters.kit) return false;
  if (filters.q && !matchesPreparedQuery(item, terms, options.kitNames?.[item.kit] ?? "")) return false;
  return true;
}

export function filterLibraryItems(items, filters = {}, options = {}) {
  const clean = { q: "", category: "", slot: "", trigger: "", weight: "", kit: "", ...filters };
  const terms = searchTerms(clean.q);
  return items.filter((item) => matchesLibraryFilters(item, clean, options, "", terms));
}

export function facetCounts(items, filters = {}, options = {}) {
  const clean = { q: "", category: "", slot: "", trigger: "", weight: "", kit: "", ...filters };
  const terms = searchTerms(clean.q);
  const values = options.values ?? {};
  const counts = Object.fromEntries(
    FACET_KEYS.map((facet) => [facet, Object.fromEntries((values[facet] ?? []).map((value) => [value, 0]))]),
  );

  for (const facet of FACET_KEYS) {
    for (const item of items) {
      if (!matchesLibraryFilters(item, clean, options, facet, terms)) continue;
      if (facet === "slot") {
        for (const slot of item.slots ?? []) counts.slot[slot] = (counts.slot[slot] ?? 0) + 1;
      } else {
        const value = item[facet];
        counts[facet][value] = (counts[facet][value] ?? 0) + 1;
      }
    }
  }
  return counts;
}

export function paginateItems(rows, page = 1, pageSize = LIBRARY_PAGE_SIZE) {
  const total = rows.length;
  const size = Math.max(1, Math.floor(pageSize));
  const pageCount = Math.ceil(total / size);
  const current = Math.min(Math.max(1, Math.floor(page) || 1), Math.max(1, pageCount));
  const startIndex = (current - 1) * size;
  return {
    pageItems: rows.slice(startIndex, startIndex + size),
    page: current,
    pageCount,
    pageSize: size,
    total,
    start: total ? startIndex + 1 : 0,
    end: Math.min(total, startIndex + size),
  };
}

export function pageNumbers(current, pageCount) {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, "gap", pageCount];
  if (current >= pageCount - 3) return [1, "gap", pageCount - 4, pageCount - 3, pageCount - 2, pageCount - 1, pageCount];
  return [1, "gap", current - 1, current, current + 1, "gap", pageCount];
}
