import type { ReactNode } from "react";

import "./assets";
import type {} from "./LICENSE-erudus.md";
import type {} from "./LICENSE-menuella.md";
import type {} from "./NOTICE.md";
import { AllergenArtwork, type AllergenArtworkKey } from "./artwork";
import { allergenBundles, allergenMetadata } from "./data";

export type AllergenKey = (typeof allergenMetadata)[number]["key"];
export type AllergenGroup = (typeof allergenMetadata)[number]["group"];
export type AllergenLocale = keyof typeof allergenBundles;

const artworkByMenuellaIcon = {
  cereals: "cereal",
  crustaceans: "crustaceans",
  eggs: "eggs",
  fish: "fish",
  peanuts: "peanuts",
  soy: "soya",
  milk: "milk",
  "tree-nuts": "nuts",
  celery: "celery",
  mustard: "mustard",
  sesame: "sesame",
  sulphites: "so2",
  lupins: "lupin",
  molluscs: "molluscs",
} as const satisfies Record<string, AllergenArtworkKey>;

const groupOrder = [
  "CEREALS",
  "CRUSTACEANS",
  "EGGS",
  "FISH",
  "PEANUTS",
  "SOY",
  "MILK",
  "TREE_NUTS",
  "CELERY",
  "MUSTARD",
  "SESAME",
  "SULPHITES",
  "LUPINS",
  "MOLLUSCS",
] as const satisfies readonly AllergenGroup[];

export interface ResolvedAllergen {
  key: AllergenKey;
  group: AllergenGroup;
  isMember: boolean;
  name: string;
  declaration: string;
  description: string;
  artwork: AllergenArtworkKey;
}

function normaliseKey(key: string) {
  return key.trim().toUpperCase();
}

/** Resolves one upstream key in the requested locale, falling back to English as the bundles specify. */
export function getAllergen(key: AllergenKey | string, locale: AllergenLocale = "en"): ResolvedAllergen | undefined {
  const wanted = normaliseKey(key);
  const metadata = allergenMetadata.find((entry) => entry.key === wanted);
  if (!metadata) return undefined;
  const bundle = allergenBundles[locale] ?? allergenBundles.en;
  const translated = bundle.allergens.find((entry) => entry.key === wanted);
  const english = allergenBundles.en.allergens.find((entry) => entry.key === wanted);
  const copy = translated ?? english;
  if (!copy) return undefined;
  return {
    key: metadata.key,
    group: metadata.group,
    isMember: metadata.isMember,
    name: copy.name,
    declaration: copy.declaration,
    description: copy.description,
    artwork: artworkByMenuellaIcon[metadata.icon],
  };
}

/** Resolves keys once and returns them in the upstream canonical order. Unknown keys are omitted. */
export function resolveAllergens(keys: readonly (AllergenKey | string)[], locale: AllergenLocale = "en") {
  const wanted = new Set(keys.map(normaliseKey));
  return allergenMetadata
    .map((entry) => getAllergen(entry.key, locale))
    .filter((entry): entry is ResolvedAllergen => entry !== undefined && wanted.has(entry.key));
}

export interface AllergenLegendEntry {
  group: AllergenGroup;
  artwork: AllergenArtworkKey;
  declaration: string;
  names: string[];
}

/** Collapses member keys under their one of the 14 statutory groups; only keys present in the input appear. */
export function groupAllergens(keys: readonly (AllergenKey | string)[], locale: AllergenLocale = "en"): AllergenLegendEntry[] {
  const grouped = new Map<AllergenGroup, AllergenLegendEntry>();
  for (const entry of resolveAllergens(keys, locale)) {
    const existing = grouped.get(entry.group) ?? {
      group: entry.group,
      artwork: entry.artwork,
      declaration: entry.declaration,
      names: [],
    };
    if (entry.isMember && !existing.names.includes(entry.name)) existing.names.push(entry.name);
    grouped.set(entry.group, existing);
  }
  return groupOrder.map((group) => grouped.get(group)).filter((entry): entry is AllergenLegendEntry => Boolean(entry));
}

export interface AllergenBadgesProps {
  keys: readonly (AllergenKey | string)[];
  locale?: AllergenLocale;
  /** Artwork is decorative and may be switched off; the written allergen name is always primary. */
  showIcon?: boolean;
  className?: string;
  chipClassName?: string;
}

export function AllergenBadges({ keys, locale = "en", showIcon = true, className, chipClassName }: AllergenBadgesProps) {
  const allergens = resolveAllergens(keys, locale);
  if (!allergens.length) return null;
  return (
    <ul aria-label="Allergens" className={`flex list-none flex-wrap items-center gap-[0.5em] p-0 ${className ?? ""}`}>
      {allergens.map((allergen) => (
        <li
          key={allergen.key}
          className={`inline-flex min-h-[2em] items-center gap-[0.4em] rounded-md border border-ink bg-white px-[0.5em] py-[0.25em] text-[1em] font-semibold leading-none text-ink ${
            chipClassName ?? ""
          }`}
        >
          <span>{allergen.name}</span>
          {showIcon && <AllergenArtwork kind={allergen.artwork} size="1.15em" className="shrink-0" />}
        </li>
      ))}
    </ul>
  );
}

export interface AllergenLegendProps extends AllergenBadgesProps {
  heading?: ReactNode;
  staffLine?: string;
}

export function AllergenLegend({
  keys,
  locale = "en",
  showIcon = true,
  className,
  heading = "Allergen information",
  staffLine = "Tell the team about any allergy before ordering.",
}: AllergenLegendProps) {
  const groups = groupAllergens(keys, locale);
  if (!groups.length) return null;
  return (
    <section aria-label="Allergen information" className={className}>
      {heading ? <h3 className="text-[1.05em] font-bold text-ink">{heading}</h3> : null}
      <ul className="mt-[0.5em] grid list-none gap-[0.4em] p-0">
        {groups.map((group) => (
          <li key={group.group} className="flex items-start gap-[0.5em] text-[1em] leading-snug text-ink">
            {showIcon && <AllergenArtwork kind={group.artwork} size="1.25em" className="mt-[0.1em] shrink-0" />}
            <span>
              <span className="font-semibold">{group.declaration}</span>
              {group.names.length > 0 && <span>: {group.names.join(", ")}</span>}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-[0.5em] text-[1em] font-semibold text-ink">{staffLine}</p>
    </section>
  );
}

export interface AllergenBadgesAndLegendProps extends AllergenBadgesProps {
  legendClassName?: string;
  heading?: ReactNode;
  staffLine?: string;
}

/** Text-first allergen chips plus a legend containing only the allergens present. Empty input renders nothing. */
export default function AllergenBadgesAndLegend({
  keys,
  locale = "en",
  showIcon = true,
  className,
  chipClassName,
  legendClassName,
  heading,
  staffLine,
}: AllergenBadgesAndLegendProps) {
  const allergens = resolveAllergens(keys, locale);
  if (!allergens.length) return null;
  return (
    <div className={className}>
      <AllergenBadges keys={keys} locale={locale} showIcon={showIcon} chipClassName={chipClassName} />
      <AllergenLegend
        keys={keys}
        locale={locale}
        showIcon={showIcon}
        className={legendClassName}
        heading={heading}
        staffLine={staffLine}
      />
    </div>
  );
}
