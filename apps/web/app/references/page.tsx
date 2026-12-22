import type { Metadata } from "next";
import { loadReferences, type Reference } from "@/lib/catalog";

export const metadata: Metadata = { title: "References" };

const heading = (t: string) => t.charAt(0).toUpperCase() + t.slice(1).replace(/-/g, " ");
const ext = { target: "_blank", rel: "noreferrer noopener" } as const;

export default function ReferencesPage() {
  const { references, skipped, note } = loadReferences();
  const groups = new Map<string, Reference[]>();
  for (const r of references) groups.set(r.type, [...(groups.get(r.type) ?? []), r]);

  return (
    <div className="m-shell m-wrap pt-6 sm:pt-12">
      <h1 className="m-title text-m-36">References</h1>
      <p className="mt-3 max-w-[34rem] text-m-ink-2">{note}</p>

      {[...groups].map(([type, rows]) => (
        <section key={type} className="mt-14 sm:mt-20" aria-labelledby={`g-${type}`}>
          <h2 id={`g-${type}`} className="flex items-baseline gap-3 m-title text-m-24">
            {heading(type)} <span className="m-num text-m-15 font-normal text-m-muted">{rows.length}</span>
          </h2>
          <ul className="mt-4">
            {rows.map((r) => (
              <li key={r.id} className="grid gap-x-8 gap-y-1 py-5 md:grid-cols-[96px_minmax(0,1fr)]">
                <span className="m-code pt-1 text-m-muted">{r.id}</span>
                <div className="min-w-0 max-w-[40rem]">
                  <h3 className="font-semibold">
                    <a href={r.url} className="m-link" {...ext}>
                      {r.name}
                    </a>
                    {r.saved && <span className="m-chip ml-3 align-middle text-m-13">Saved before</span>}
                  </h3>
                  <p className="mt-1 text-m-ink-2">
                    <span className="font-semibold text-m-ink">Best for:</span> {r.bestFor}
                  </p>
                  <p className="mt-1 text-m-ink-2">{r.why}</p>
                  <p className="mt-2 text-m-15 text-m-muted">{r.checked.signal}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="mt-14 sm:mt-20" aria-labelledby="skipped">
        <h2 id="skipped" className="m-title text-m-24">
          Not included
        </h2>
        <ul className="mt-4 grid max-w-[40rem] gap-2 text-m-ink-2">
          {skipped.map((s) => (
            <li key={s.url}>
              <a href={s.url} className="m-link" {...ext}>
                {s.name}
              </a>
              : {s.reason}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
