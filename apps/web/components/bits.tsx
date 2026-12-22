import type { Kit, Verdict } from "@/lib/catalog";

export function Plate({ id, size }: { id: string; size?: "lg" | "xl" }) {
  return <span className={`plate${size ? ` plate-${size}` : ""}`}>{id}</span>;
}

const verdictLabel: Record<Verdict, string> = { keep: "Keep", watch: "Watch", drop: "Drop" };

const verdictClass: Record<Verdict, string> = { keep: "m-chip m-chip-strong", watch: "m-chip", drop: "m-chip m-chip-struck" };

export function EvidenceChip({ value }: { value: Verdict }) {
  return <span className={verdictClass[value]}>{verdictLabel[value]}</span>;
}

export function MaintainerChip({ verdict }: { verdict: Kit["verdictMaintainer"] }) {
  if (!verdict) return <span className="m-chip m-chip-dashed">No verdict</span>;
  return verdict.value === "kept" ? (
    <span className="m-chip m-chip-strong">Kept</span>
  ) : (
    <span className="m-chip m-chip-struck">Closed</span>
  );
}

const installLabel = { verified: "Verified", unverified: "Unverified", failed: "Failed", none: "No install" } as const;
const installClass = { verified: "", unverified: " m-chip-dashed", failed: " m-chip-struck", none: " m-chip-dashed" } as const;

export function InstallBadge({ status }: { status: Kit["install"]["status"] }) {
  return (
    <span className={`m-chip gap-1.5 text-m-13${installClass[status]}`}>
      {status === "verified" && (
        <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M2 7.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      )}
      {installLabel[status]}
    </span>
  );
}

export const clientUseLine = {
  ok: "Fine for client sites",
  limits: "Fine inside a finished site, with limits",
  unclear: "Read the site terms first",
  none: "No licence published",
} as const;
