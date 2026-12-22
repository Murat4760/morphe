import fs from "node:fs";
import path from "node:path";
import type { Category } from "../library/types";
import { coalesceRanges, type NumberRange } from "./number-ranges.mjs";

export { formatNumberRanges, formatNumberRangesInWords } from "./number-ranges.mjs";
export type { NumberRange } from "./number-ranges.mjs";

export type Verdict = "keep" | "watch" | "drop";
export type Kit = {
  id: string;
  slug: string;
  name: string;
  kind: string;
  framework: string;
  motionLevel: "none" | "subtle" | "medium" | "heavy" | "engine";
  useCases: string[];
  site: string | null;
  repo: string | null;
  license: { label: string; spdx: string | null; clientUse: "ok" | "limits" | "unclear" | "none" };
  stars: number | null;
  lastPush: string | null;
  created: string | null;
  factsDate: string;
  install: {
    command: string | null;
    status: "verified" | "unverified" | "failed" | "none";
    note: string;
    source: string | null;
  };
  goodFor: string;
  badFor: string;
  verdictMaintainer: { value: "kept" | "closed"; date: string } | null;
  verdictEvidence: { value: Verdict; reasons: string[]; date: string };
  verdictsDiffer: boolean;
  demo: string;
  demoComponent?: string;
  demoNote?: string;
};
export type KitsFile = { generated: string; count: number; verdictRules: Record<Verdict, string>; kits: Kit[] };
export type Reference = {
  id: string;
  name: string;
  url: string;
  type: string;
  saved: boolean;
  bestFor: string;
  why: string;
  checked: { status: string; signal: string };
};
export type ReferencesFile = {
  note: string;
  references: Reference[];
  skipped: { name: string; url: string; reason: string }[];
};

const read = <T,>(file: string): T =>
  JSON.parse(fs.readFileSync(path.join(process.cwd(), "..", "..", "catalog", file), "utf8")) as T;

export const loadKits = () => read<KitsFile>("kits.json");
export const loadReferences = () => read<ReferencesFile>("references.json");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const dayMonth = (iso: string) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
export const fullDate = (iso: string) => `${dayMonth(iso)} ${iso.slice(0, 4)}`;
export const lower = (id: string) => id.toLowerCase();

export type ManifestEntry = { n: number; id: string; name: string; kit: string; category: Category; upstream: string };
export type Group = {
  category: Category;
  from: number;
  to: number;
  planned: number;
  ranges: NumberRange[];
  contiguous: boolean;
};

export const loadManifest = () => read<{ count: number; items: ManifestEntry[] }>("library-manifest.json");

export function manifestGroups(): Group[] {
  const numbers = new Map<Category, number[]>();
  for (const { n, category } of loadManifest().items) numbers.set(category, [...(numbers.get(category) ?? []), n]);
  return [...numbers]
    .map(([category, values]) => {
      const ranges = coalesceRanges(values);
      return {
        category,
        from: ranges[0][0],
        to: ranges.at(-1)?.[1] ?? ranges[0][1],
        planned: values.length,
        ranges,
        contiguous: ranges.length === 1,
      };
    })
    .sort((a, b) => a.from - b.from || a.category.localeCompare(b.category));
}

export function manifestKits() {
  const kits = new Map<string, number>();
  for (const { kit } of loadManifest().items) kits.set(kit, (kits.get(kit) ?? 0) + 1);
  return [...kits].map(([kit, planned]) => ({ kit, planned })).sort((a, b) => b.planned - a.planned || a.kit.localeCompare(b.kit));
}
