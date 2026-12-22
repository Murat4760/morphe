"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EvidenceChip, InstallBadge, MaintainerChip } from "@/components/bits";
import type { Kit } from "@/lib/catalog";

type Filters = { framework: string; license: string; motion: string; useCase: string; verdict: string; demo: string };
const EMPTY: Filters = { framework: "", license: "", motion: "", useCase: "", verdict: "", demo: "" };
const DEMOS = ["live", "no live demo"];
const MOTION_ORDER = ["none", "subtle", "medium", "heavy", "engine"];
const VERDICTS = ["keep", "watch", "drop"];

const uniq = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="m-label">
      {label}
      <select className="m-field pr-8" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">All</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function KitBrowser({ kits, planned }: { kits: Kit[]; planned: Record<string, number> }) {
  const [f, setF] = useState<Filters>(EMPTY);
  const set = (k: keyof Filters) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const facets = useMemo(
    () => ({
      framework: uniq(kits.map((k) => k.framework)),
      license: uniq(kits.map((k) => k.license.label)),
      motion: MOTION_ORDER.filter((m) => kits.some((k) => k.motionLevel === m)),
      useCase: uniq(kits.flatMap((k) => k.useCases)),
      verdict: VERDICTS.filter((v) => kits.some((k) => k.verdictEvidence.value === v)),
      demo: DEMOS.filter((d) => kits.some((k) => (k.demo === "live") === (d === "live"))),
    }),
    [kits],
  );

  const shown = kits.filter(
    (k) =>
      (!f.framework || k.framework === f.framework) &&
      (!f.license || k.license.label === f.license) &&
      (!f.motion || k.motionLevel === f.motion) &&
      (!f.useCase || k.useCases.includes(f.useCase)) &&
      (!f.verdict || k.verdictEvidence.value === f.verdict) &&
      (!f.demo || (k.demo === "live") === (f.demo === "live")),
  );
  const active = Object.values(f).some(Boolean);

  return (
    <div>
      <form onSubmit={(e) => e.preventDefault()} aria-label="Filter kits">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6">
          <Select label="Framework" value={f.framework} options={facets.framework} onChange={set("framework")} />
          <Select label="Licence" value={f.license} options={facets.license} onChange={set("license")} />
          <Select label="Motion level" value={f.motion} options={facets.motion} onChange={set("motion")} />
          <Select label="Use case" value={f.useCase} options={facets.useCase} onChange={set("useCase")} />
          <Select label="Evidence verdict" value={f.verdict} options={facets.verdict} onChange={set("verdict")} />
          <Select label="Demo" value={f.demo} options={facets.demo} onChange={set("demo")} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <p className="text-m-15 font-semibold" role="status" aria-live="polite">
            Showing {shown.length} of {kits.length} kits
          </p>
          <button type="button" className="m-btn m-btn-quiet" onClick={() => setF(EMPTY)} disabled={!active}>
            Clear all
          </button>
        </div>
      </form>

      {shown.length === 0 ? (
        <p className="m-note mt-8 max-w-[34rem] p-5">No kit matches these filters. Clear a filter to see more.</p>
      ) : (
        <ul className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((k) => {
            const drop = k.verdictEvidence.value === "drop";
            return (
              <li key={k.id} className={drop ? "dropped" : ""}>
                <article className="relative h-full pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="m-code text-m-muted">{k.id}</span>
                    <span className="flex flex-wrap items-center justify-end gap-2">
                      {k.demo === "live" && <span className="m-chip text-m-13">Live demo</span>}
                      <InstallBadge status={k.install.status} />
                    </span>
                  </div>
                  <h2 className={`mt-2 m-title text-m-24 ${drop ? "text-m-muted" : ""}`}>
                    <Link
                      href={`/kits/${k.id.toLowerCase()}`}
                      className="after:absolute after:inset-0 after:content-[''] hover:underline hover:decoration-1 hover:underline-offset-4"
                    >
                      {k.name}
                    </Link>
                  </h2>
                  <dl className="m-facts mt-3">
                    <dt>Framework</dt>
                    <dd>{k.framework}</dd>
                    <dt>Licence</dt>
                    <dd>{k.license.label}</dd>
                    <dt>Motion</dt>
                    <dd>{k.motionLevel}</dd>
                  </dl>
                  {planned[k.id] > 0 && (
                    <p className="mt-2 text-m-15">
                      <span className="m-num">{planned[k.id]}</span> forms in the library
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-m-15">
                    <span className="flex items-center gap-2">
                      <span className="text-m-muted">Maintainer</span>
                      <MaintainerChip verdict={k.verdictMaintainer} />
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="text-m-muted">Evidence</span>
                      <EvidenceChip value={k.verdictEvidence.value} />
                    </span>
                  </div>
                  {k.verdictsDiffer && <p className="mt-3 text-m-15 text-m-muted">Verdicts differ</p>}
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
