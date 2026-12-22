import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import DemoBay from "@/components/demos/DemoBay";
import { clientUseLine, EvidenceChip, InstallBadge, MaintainerChip } from "@/components/bits";
import { dayMonth, fullDate, loadKits, lower } from "@/lib/catalog";

export const dynamicParams = false;

export function generateStaticParams() {
  return loadKits().kits.map((k) => ({ id: lower(k.id) }));
}

const find = (id: string) => {
  const { kits } = loadKits();
  const i = kits.findIndex((k) => lower(k.id) === id);
  return { kits, i };
};

export async function generateMetadata({ params }: PageProps<"/kits/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { kits, i } = find(id);
  return { title: i < 0 ? "Kit" : `${kits[i].id} ${kits[i].name}` };
}

const ext = { target: "_blank", rel: "noreferrer noopener" } as const;

export default async function KitPage({ params }: PageProps<"/kits/[id]">) {
  const { id } = await params;
  const { kits, i } = find(id);
  if (i < 0) notFound();
  const k = kits[i];
  const prev = kits[i - 1];
  const next = kits[i + 1];
  const drop = k.verdictEvidence.value === "drop";
  const facts: [string, string][] = [];
  if (k.stars !== null) facts.push(["Stars", k.stars.toLocaleString("en-US")]);
  if (k.lastPush) facts.push(["Last push", fullDate(k.lastPush)]);
  if (k.created) facts.push(["Created", fullDate(k.created)]);
  facts.push(["Facts date", fullDate(k.factsDate)]);

  return (
    <article className={`m-shell m-wrap pt-6 sm:pt-10 ${drop ? "dropped" : ""}`}>
      <div className={drop ? "grayscale" : ""}>
        {drop && (
          <div className="m-note mb-8 border-l-2 border-m-ink p-5" role="note">
            <p className="m-title text-m-24">Dropped</p>
            <ul className="mt-3 list-disc pl-5">
              {k.verdictEvidence.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        <p className="m-code text-m-muted">{k.id}</p>
        <h1 className="mt-2 m-title text-m-36">{k.name}</h1>
        <p className="mt-3 text-m-15 text-m-muted">
          {k.framework} · {k.kind} · motion: {k.motionLevel}
        </p>
        <p className="mt-1 text-m-ink-2">{k.useCases.join(", ")}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          {k.site && (
            <a href={k.site} className="m-btn" {...ext}>
              Open site
            </a>
          )}
          {k.repo && (
            <a href={k.repo} className="m-btn m-btn-quiet" {...ext}>
              Open repo
            </a>
          )}
        </div>

        {k.demo === "live" && (
          <section className="mt-14" aria-labelledby="demo">
            <h2 id="demo" className="m-title text-m-24">
              Live demo
            </h2>
            <p className="m-code mt-2 text-m-15">{k.demoComponent}</p>
            <p className="mt-1 max-w-[34rem] text-m-ink-2">
              A real component from this kit, running in this page. It uses the colours of the library previews.
            </p>
            <div className="m-specimen mt-4 min-h-[400px] overflow-hidden bg-white px-4">
              <DemoBay id={k.id} />
            </div>
          </section>
        )}

        <section className="mt-14" aria-labelledby="source">
          <h2 id="source" className="m-title text-m-24">
            Source
          </h2>
          {k.demo !== "live" && k.demoNote && <p className="mt-2 max-w-[34rem] text-m-ink-2">No live demo. {k.demoNote}</p>}
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-m-15">
            {k.site && (
              <a href={k.site} className="m-link" {...ext}>
                Open the kit&apos;s site
              </a>
            )}
            {k.repo && (
              <a href={k.repo} className="m-link" {...ext}>
                Open the repository
              </a>
            )}
          </p>
        </section>

        <section className="mt-14" aria-labelledby="install">
          <h2 id="install" className="m-title text-m-24">
            Install
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <InstallBadge status={k.install.status} />
          </div>
          {k.install.command && (
            <div className="mt-4">
              <pre className="m-scroll overflow-x-auto bg-m-raised p-4 font-m-code text-m-13 text-m-ink">
                <code>{k.install.command}</code>
              </pre>
              <div className="mt-3">
                <CopyButton text={k.install.command} />
              </div>
            </div>
          )}
          <p className="mt-4 max-w-[34rem] text-m-ink-2">{k.install.note}</p>
          {k.install.source && <p className="mt-1 text-m-15 text-m-muted">Source: {k.install.source}</p>}
        </section>

        <section className="mt-14" aria-labelledby="licence">
          <h2 id="licence" className="m-title text-m-24">
            Licence
          </h2>
          <p className="mt-4">
            <span className="font-semibold">{k.license.label}</span>. {clientUseLine[k.license.clientUse]}.
          </p>
          <p className="mt-1 text-m-15 text-m-muted">The licence belongs to the project. Check it on the kit site or repo.</p>
        </section>

        <section className="mt-14 grid gap-x-10 gap-y-8 md:grid-cols-2" aria-label="Good for and bad for">
          <div className="pt-4">
            <h2 className="text-m-17 font-semibold">Good for</h2>
            <p className="mt-2 text-m-ink-2">{k.goodFor}</p>
          </div>
          <div className="pt-4">
            <h2 className="text-m-17 font-semibold">Bad for</h2>
            <p className="mt-2 text-m-ink-2">{k.badFor}</p>
          </div>
        </section>

        <section className="mt-14" aria-labelledby="facts">
          <h2 id="facts" className="m-title text-m-24">
            Facts
          </h2>
          <dl className="m-facts mt-4">
            {facts.map(([label, value]) => (
              <div key={label} className="contents">
                <dt>{label}</dt>
                <dd className="m-num font-normal">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-14" aria-labelledby="verdicts">
          <h2 id="verdicts" className="m-title text-m-24">
            Verdicts
          </h2>
          {k.verdictsDiffer && (
            <p className="m-chip mt-4">These differ</p>
          )}
          <div className="mt-4 grid gap-x-10 gap-y-8 md:grid-cols-2">
            <div className="pt-4">
              <h3 className="text-m-17 font-semibold">Maintainer{k.verdictMaintainer ? `, ${dayMonth(k.verdictMaintainer.date)}` : ""}</h3>
              <p className="mt-3">
                <MaintainerChip verdict={k.verdictMaintainer} />
              </p>
            </div>
            <div className="pt-4">
              <h3 className="text-m-17 font-semibold">Evidence, {dayMonth(k.verdictEvidence.date)}</h3>
              <p className="mt-3">
                <EvidenceChip value={k.verdictEvidence.value} />
              </p>
              <ul className="mt-3 list-disc pl-5 text-m-ink-2">
                {k.verdictEvidence.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      <nav className="mt-16 flex flex-wrap justify-between gap-4 pt-6" aria-label="Previous and next kit">
        {prev ? (
          <Link href={`/kits/${lower(prev.id)}`} className="m-link">
            Previous: {prev.id} {prev.name}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/kits/${lower(next.id)}`} className="m-link">
            Next: {next.id} {next.name}
          </Link>
        )}
      </nav>
    </article>
  );
}
