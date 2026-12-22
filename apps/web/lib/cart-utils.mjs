export const slotOrder = [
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

export function warningsFor(items) {
  const warnings = [];
  const heroes = items.filter((item) => item.heroEffect);
  const webgl = items.filter((item) => item.weight === "webgl");
  const kits = new Set(items.map((item) => item.kit));
  if (heroes.length > 1) warnings.push("More than one item is a hero effect. Keep one per page.");
  if (webgl.length > 1) warnings.push("More than one item uses WebGL. Check phones carefully.");
  if (kits.size > 3) warnings.push("More than three kits are mixed. Restyle them into one system.");
  return warnings;
}

export function groupedItems(items) {
  const groups = new Map();
  for (const item of items) {
    const slot = item.slots[0] ?? "wrapper";
    groups.set(slot, [...(groups.get(slot) ?? []), item]);
  }
  const known = slotOrder.filter((slot) => groups.has(slot));
  const extras = [...groups.keys()].filter((slot) => !slotOrder.includes(slot)).sort((a, b) => a.localeCompare(b));
  return [...known, ...extras].map((slot) => [slot, groups.get(slot) ?? []]);
}
