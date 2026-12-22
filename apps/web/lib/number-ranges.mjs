export function coalesceRanges(numbers) {
  const ranges = [];
  for (const n of [...numbers].sort((a, b) => a - b)) {
    const current = ranges.at(-1);
    if (!current || n > current[1] + 1) ranges.push([n, n]);
    else if (n === current[1] + 1) current[1] = n;
  }
  return ranges;
}

function rangeLabels(ranges) {
  return ranges.map(([from, to]) => (from === to ? `${from}` : `${from}–${to}`));
}

export function formatNumberRanges(ranges) {
  return rangeLabels(ranges).join(", ");
}

export function formatNumberRangesInWords(ranges) {
  const labels = rangeLabels(ranges);
  if (labels.length <= 2) return labels.join(" and ");
  return `${labels.slice(0, -1).join(", ")}, and ${labels.at(-1)}`;
}
