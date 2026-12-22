import assert from "node:assert/strict";
import test from "node:test";
import {
  LIBRARY_PAGE_SIZE,
  categoryOrder,
  facetCounts,
  filterLibraryItems,
  libraryQueryString,
  libraryUrl,
  matchesQuery,
  normalizeLibraryFilters,
  pageNumbers,
  paginateItems,
  slotFilterOrder,
  triggerOrder,
  weightOrder,
} from "../lib/library-filter.mjs";

function fixture(id, overrides = {}) {
  return {
    id,
    n: 1,
    name: id,
    kit: "UI-01",
    category: "text",
    slots: ["text"],
    trigger: "load",
    weight: "light",
    heroEffect: false,
    deps: {},
    files: ["component.tsx"],
    source: { repo: "repo", commit: "commit", path: "component.tsx" },
    licence: "MIT",
    goodFor: "",
    changes: [],
    ...overrides,
  };
}

const blur = fixture("UI-14-001", {
  name: "Blur text",
  kit: "UI-14",
  category: "text",
  slots: ["text", "hero"],
  goodFor: "A quiet headline that should settle in once.",
  source: { repo: "repo", commit: "commit", path: "src/ts-tailwind/TextAnimations/BlurText/BlurText.tsx" },
  tags: ["kinetic headline"],
});
const menuFilter = fixture("CSS-03-001", {
  name: "Menu filter chips",
  kit: "CSS-03",
  category: "menu",
  slots: ["menu", "booking"],
  trigger: "click",
  goodFor: "Filtering vegan dishes without hiding the count.",
  source: { repo: "repo", commit: "commit", path: "patterns/filter-chips/style.css" },
  tags: ["dietary"],
});
const aurora = fixture("UI-14-002", {
  name: "Aurora",
  kit: "UI-14",
  category: "background",
  slots: ["background", "hero"],
  trigger: "loop",
  weight: "webgl",
  heroEffect: true,
  goodFor: "A quiet ambient backdrop.",
  source: { repo: "repo", commit: "commit", path: "src/ts-tailwind/Backgrounds/Aurora/Aurora.tsx" },
});
const marquee = fixture("UI-11-018", {
  name: "Review marquee",
  kit: "UI-11",
  category: "proof",
  slots: ["reviews"],
  trigger: "loop",
  weight: "medium",
  goodFor: "Customer quotes in a compact strip.",
  source: { repo: "repo", commit: "commit", path: "registry/default/magicui/marquee.tsx" },
});
const nav = fixture("UI-01-005", {
  name: "Nav underline",
  kit: "UI-01",
  category: "nav",
  slots: ["nav"],
  trigger: "hover",
  goodFor: "A keyboard-readable navigation row.",
  source: { repo: "repo", commit: "commit", path: "components/core/animated-background.tsx" },
});

const rows = [blur, menuFilter, aurora, marquee, nav];
const kitNames = { "UI-14": "Animata", "UI-11": "Magic UI" };
const ids = (matches) => matches.map((item) => item.id);

test("search matches name, kit id and name, category, slots and tags", () => {
  const search = (q) => ids(filterLibraryItems(rows, { q }, { kitNames }));
  assert.deepEqual(search("text blur"), ["UI-14-001"]);
  assert.deepEqual(search("magic ui"), ["UI-11-018"]);
  assert.deepEqual(search("proof"), ["UI-11-018"]);
  assert.deepEqual(search("booking"), ["CSS-03-001"]);
  assert.deepEqual(search("dietary"), ["CSS-03-001"]);
  assert.deepEqual(search("headline"), ["UI-14-001"]);
  assert.ok(matchesQuery(blur, "KINETIC headline"));
  assert.ok(matchesQuery(blur, "UI-14"));
  assert.ok(matchesQuery(blur, "animata", kitNames[blur.kit]));
});

test("filters combine category, slot, trigger, weight and kit", () => {
  assert.deepEqual(ids(filterLibraryItems(rows, { category: "background" })), ["UI-14-002"]);
  assert.deepEqual(ids(filterLibraryItems(rows, { slot: "reviews" })), ["UI-11-018"]);
  assert.deepEqual(ids(filterLibraryItems(rows, { trigger: "hover" })), ["UI-01-005"]);
  assert.deepEqual(ids(filterLibraryItems(rows, { weight: "webgl" })), ["UI-14-002"]);
  assert.deepEqual(ids(filterLibraryItems(rows, { kit: "UI-14" })), ["UI-14-001", "UI-14-002"]);
  assert.deepEqual(
    ids(
      filterLibraryItems(rows, {
        category: "menu",
        slot: "booking",
        trigger: "click",
        weight: "light",
        kit: "CSS-03",
      }),
    ),
    ["CSS-03-001"],
  );
  assert.deepEqual(filterLibraryItems(rows, { category: "menu", slot: "reviews" }), []);
});

test("URL filters are normalised and serialised in a stable order", () => {
  const input = new URLSearchParams("q=+Blur++text&category=TEXT&slot=hero&trigger=bad&weight=LIGHT&kit=ui-14&page=3");
  const filters = normalizeLibraryFilters(input, { values: { kit: ["UI-14"] } });
  assert.deepEqual(filters, {
    q: "Blur text",
    category: "text",
    slot: "hero",
    trigger: "",
    weight: "light",
    kit: "UI-14",
    page: 3,
  });
  assert.equal(
    libraryQueryString({ ...filters, trigger: "load", page: 2 }),
    "q=Blur+text&category=text&slot=hero&trigger=load&weight=light&kit=UI-14&page=2",
  );
  assert.equal(libraryUrl("/library", { page: 1 }), "/library");
  assert.equal(libraryUrl("/library", { q: "aurora" }), "/library?q=aurora");
  assert.equal(normalizeLibraryFilters({ page: "-4" }).page, 1);
  assert.equal(normalizeLibraryFilters({ page: "not-a-page" }).page, 1);
});

test("facet counts answer the current search while ignoring their own facet", () => {
  const kits = ["UI-14", "CSS-03", "UI-01", "UI-11"];
  const counts = facetCounts(rows, { category: "text", kit: "UI-14" }, {
    kitNames,
    values: { category: categoryOrder, slot: slotFilterOrder, trigger: triggerOrder, weight: weightOrder, kit: kits },
  });

  assert.equal(counts.category.text, 1);
  assert.equal(counts.category.background, 1);
  assert.equal(counts.category.menu, 0);
  assert.equal(counts.kit["UI-14"], 1);
  assert.equal(counts.kit["UI-01"], 0);
  assert.equal(counts.slot.text, 1);
  assert.equal(counts.slot.hero, 1);
  assert.equal(counts.slot.booking, 0);
  assert.equal(counts.weight.light, 1);
  assert.equal(counts.weight.webgl, 0);
});

test("pagination clamps out-of-range pages and reports the visible range", () => {
  assert.equal(LIBRARY_PAGE_SIZE, 48);
  const many = Array.from({ length: 700 }, (_, index) =>
    fixture(`UI-99-${String(index + 1).padStart(3, "0")}`, {
      n: index + 1,
      name: `Form ${index + 1}`,
      tags: [`tag-${index + 1}`],
    }),
  );
  const second = paginateItems(many, 2);
  assert.equal(second.pageCount, 15);
  assert.equal(second.pageItems.length, 48);
  assert.equal(second.start, 49);
  assert.equal(second.end, 96);
  const last = paginateItems(many, 99);
  assert.equal(last.page, 15);
  assert.equal(last.start, 673);
  assert.equal(last.end, 700);
  assert.equal(last.pageItems.length, 28);
  assert.deepEqual(paginateItems([], 4), {
    pageItems: [],
    page: 1,
    pageCount: 0,
    pageSize: 48,
    total: 0,
    start: 0,
    end: 0,
  });
  assert.deepEqual(ids(filterLibraryItems(many, { q: "tag 699" })), ["UI-99-699"]);
});

test("long page lists use compact deterministic gaps", () => {
  assert.deepEqual(pageNumbers(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageNumbers(8, 15), [1, "gap", 7, 8, 9, "gap", 15]);
  assert.deepEqual(pageNumbers(15, 15), [1, "gap", 11, 12, 13, 14, 15]);
});
