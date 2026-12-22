import "./assets";
import type {} from "./LICENSE-erudus.md";
import { DietArtwork, type DietType } from "./artwork";

export type { DietType } from "./artwork";

export type CertifiedDiets = boolean | Partial<Record<"halal" | "kosher", boolean>>;

const dietOrder = ["vegan", "vegetarian", "halal", "kosher"] as const satisfies readonly DietType[];
const labels: Record<DietType, string> = {
  vegan: "Vegan",
  vegetarian: "Vegetarian",
  halal: "Halal",
  kosher: "Kosher",
};

function certificationRequired(type: DietType): type is "halal" | "kosher" {
  return type === "halal" || type === "kosher";
}

function isCertified(type: "halal" | "kosher", certified: CertifiedDiets | undefined) {
  if (typeof certified === "boolean") return certified;
  return certified?.[type] === true;
}

/** True when this diet may be displayed. Halal and kosher are certification claims, not preferences. */
export function canShowDiet(type: DietType, certified?: CertifiedDiets) {
  return !certificationRequired(type) || isCertified(type, certified);
}

export interface DietBadgeProps {
  type: DietType;
  certified?: CertifiedDiets;
  /** Artwork is decorative and may be switched off; the written diet name is always primary. */
  showIcon?: boolean;
  className?: string;
}

export function DietBadge({ type, certified, showIcon = true, className }: DietBadgeProps) {
  if (!canShowDiet(type, certified)) return null;
  return (
    <span
      className={`inline-flex min-h-[2em] items-center gap-[0.4em] rounded-md border border-ink bg-white px-[0.5em] py-[0.25em] text-[1em] font-semibold leading-none text-ink ${
        className ?? ""
      }`}
    >
      <span>{labels[type]}</span>
      {showIcon && <DietArtwork type={type} size="1.15em" className="shrink-0" />}
    </span>
  );
}

export interface DietBadgesProps {
  diets: readonly DietType[];
  certified?: CertifiedDiets;
  showIcon?: boolean;
  className?: string;
  chipClassName?: string;
}

/** Written diet badges in a fixed order. Uncertified halal or kosher entries are omitted rather than downgraded. */
export default function DietBadges({ diets, certified, showIcon = true, className, chipClassName }: DietBadgesProps) {
  const wanted = new Set(diets);
  const visible = dietOrder.filter((type) => wanted.has(type) && canShowDiet(type, certified));
  if (!visible.length) return null;
  return (
    <ul aria-label="Diets" className={`flex list-none flex-wrap items-center gap-[0.5em] p-0 ${className ?? ""}`}>
      {visible.map((type) => (
        <li key={type}>
          <DietBadge type={type} certified={certified} showIcon={showIcon} className={chipClassName} />
        </li>
      ))}
    </ul>
  );
}
