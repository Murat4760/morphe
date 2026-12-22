import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { EvidenceChip } from "@/components/bits";
import { items } from "@/library/index.generated";
import { formatNumberRangesInWords, loadKits, loadManifest, manifestGroups, type Verdict } from "@/lib/catalog";

export const metadata: Metadata = { title: "About" };

const shellForms = [
  { id: "UI-01-001", where: "Home title", note: "In use" },
  { id: "UI-01-006", where: "Row of forms on the home page", note: "In use" },
  { id: "UI-01-008", where: "Category tabs in the library", note: "In use" },
  { id: "UI-10-008", where: "Cart", note: "Not used: its drag-to-close sheet would break the cart checks, so the cart stays a plain dialog" },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12 sm:mt-16">
      <h2 className="m-title text-m-24">{title}</h2>
      <div className="mt-3 grid gap-3 text-m-ink-2">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  const { verdictRules, kits } = loadKits();
  const manifest = loadManifest();
  const groups = manifestGroups();
  const liveCount = kits.filter((k) => k.demo === "live").length;
  const merged = new Set(items.map((item) => item.id));
  const forms = shellForms
    .map((form) => ({ ...form, entry: manifest.items.find((entry) => entry.id === form.id) }))
    .sort((a, b) => (a.entry?.n ?? 0) - (b.entry?.n ?? 0));

  return (
    <div className="m-shell m-wrap pt-6 sm:pt-12">
      <div className="max-w-[34rem]">
        <h1 className="m-title text-m-36">About</h1>
        <p className="mt-4 text-m-24 text-m-ink-2">
          Morphe is an open source library of interface components for restaurant and small-business demo sites. The
          name is a Greek word for form or shape.
        </p>

        <Section title="Numbers">
          <p>
            Each form has a number from 1 to <span className="m-num font-normal">{manifest.count}</span>. A number stays
            with its form, and no other form gets it later. The groups hold these numbers:{" "}
            {groups.map((group, index) => (
              <span key={group.category}>
                {group.category}{" "}
                <span className="m-num font-normal">{formatNumberRangesInWords(group.ranges)}</span>
                {index < groups.length - 2 ? ", " : index === groups.length - 2 ? " and " : "."}
              </span>
            ))}
          </p>
          <p>
            On the home page, the numbers show what depends on what. Each whole number needs the one before it, and 1.1
            adds to 1.
          </p>
        </Section>

        <Section title="The evidence verdicts">
          <ul className="grid gap-4">
            {(["keep", "watch", "drop"] as Verdict[]).map((v) => (
              <li key={v} className="flex flex-wrap items-start gap-x-4 gap-y-2">
                <span className="w-20 shrink-0">
                  <EvidenceChip value={v} />
                </span>
                <p className="min-w-0 flex-1 basis-64">{verdictRules[v]}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Two verdicts side by side">
          <p>
            The maintainer&apos;s own verdicts from 24 November sit beside the evidence verdicts. When they differ, both stay
            visible.
          </p>
        </Section>

        <Section title="Facts are dated">
          <p>
            Stars, push dates and licence labels come from each project at the date shown on its page. They go stale, so
            check the date.
          </p>
        </Section>

        <Section title="Live demos">
          <p>
            <span className="m-num font-normal">{liveCount}</span> kits have a live demo built from the real component. A
            kit gets one when its licence allows the code to run here and it has a component to run. The rest show a
            link and the reason.
          </p>
        </Section>

        <Section title="Licences">
          <p>
            Every licence belongs to its project. The line on a kit page is a summary, not legal advice. Open a kit from
            the{" "}
            <Link href="/kits" className="m-link">
              kits list
            </Link>{" "}
            to read its licence label and follow the link to the source.
          </p>
        </Section>

        <Section title="Search engines">
          <p>By default this site tells search engines to skip every page. Remove the header in next.config.ts and app/robots.ts to change that.</p>
        </Section>

        <Section title="Colophon">
          <p>
            Morphe uses the three faces of its own previews: Archivo for titles, IBM Plex Sans for text and IBM Plex Mono for
            codes. The home title moves Archivo along its width and weight.
          </p>
          <p>Morphe is built from forms in its own library. The table lists each one and where it works.</p>
        </Section>
      </div>

      <div className="m-scroll mt-6 max-w-[48rem] overflow-x-auto">
        <table className="w-full min-w-[34rem] text-m-15">
          <caption className="sr-only">Forms this site uses</caption>
          <thead>
            <tr className="text-left text-m-muted">
              <th scope="col" className="w-12 pb-2 font-normal">
                Form
              </th>
              <th scope="col" className="pb-2 font-normal">
                Name
              </th>
              <th scope="col" className="pb-2 font-normal">
                Where
              </th>
              <th scope="col" className="pb-2 font-normal">
                Now
              </th>
            </tr>
          </thead>
          <tbody>
            {forms.map(({ id, entry, where, note }) => (
              <tr key={id}>
                <td className="m-num pt-2 align-top">{entry?.n}</td>
                <td className="pt-2 pr-4 align-top">
                  {merged.has(id) ? (
                    <Link href={`/library/${id.toLowerCase()}`} className="m-link">
                      {entry?.name}
                    </Link>
                  ) : (
                    entry?.name
                  )}
                  <span className="m-code block whitespace-nowrap text-m-muted">{id}</span>
                </td>
                <td className="pt-2 pr-4 align-top">{where}</td>
                <td className="pt-2 align-top text-m-ink-2">
                  {note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
