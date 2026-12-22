import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ItemActions from "@/components/library/ItemActions";
import Preview from "@/components/library/Preview";
import { items, kitNames } from "@/library/index.generated";
import { weightLabel } from "@/library/display";
import { formatNumberRangesInWords, manifestGroups } from "@/lib/catalog";

export const dynamicParams = false;

export function generateStaticParams() {
  return items.map((item) => ({ id: item.id.toLowerCase() }));
}

function findItem(id: string) {
  return items.find((item) => item.id.toLowerCase() === id);
}

export async function generateMetadata({ params }: PageProps<"/library/[id]">): Promise<Metadata> {
  const { id } = await params;
  const item = findItem(id);
  return { title: item ? `${item.id} ${item.name}` : "Library item" };
}

export default async function LibraryItemPage({ params }: PageProps<"/library/[id]">) {
  const { id } = await params;
  const item = findItem(id);
  if (!item) notFound();
  const deps = Object.entries(item.deps);
  const group = manifestGroups().find((entry) => entry.category === item.category);
  const ext = { target: "_blank", rel: "noreferrer noopener" } as const;

  return (
    <article className="m-shell m-wrap pt-6 sm:pt-10">
      <Link href="/library" className="m-link text-m-15">
        Back to library
      </Link>

      <div className="mt-6 grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <header className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 lg:col-start-2 lg:row-start-1">
          <span className="m-num text-m-36 leading-[1.1]">{item.n}</span>
          <div className="min-w-0">
            <h1 className="m-title text-m-36">{item.name}</h1>
            <p className="m-code mt-2 text-m-muted">{item.id}</p>
            <p className="mt-4 max-w-[34rem] text-m-ink-2">{item.goodFor}</p>
            <div className="mt-5">
              <ItemActions item={item} />
            </div>
          </div>
        </header>

        <section className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1" aria-labelledby="preview-title">
          <h2 id="preview-title" className="sr-only">
            Live preview
          </h2>
          <div className="m-plate m-specimen aspect-[4/3] overflow-hidden">
            <Preview item={item} large />
          </div>
        </section>

        <aside className="min-w-0 lg:col-start-2" aria-labelledby="facts-title">
          <h2 id="facts-title" className="text-m-15 font-semibold">
            Facts
          </h2>
          <dl className="m-facts mt-3">
            <dt>Number</dt>
            <dd className="m-num font-normal text-m-ink">{item.n}</dd>
            <dt>Kit</dt>
            <dd>{kitNames[item.kit] ?? item.kit}</dd>
            <dt>Category</dt>
            <dd>
              {item.category}
              {group && (
                <span className="text-m-muted">
                  , {group.contiguous ? `forms ${group.from} to ${group.to}` : `numbers ${formatNumberRangesInWords(group.ranges)}`}
                </span>
              )}
            </dd>
            <dt>Slots</dt>
            <dd>{item.slots.join(", ")}</dd>
            <dt>Trigger</dt>
            <dd>{item.trigger}</dd>
            <dt>Weight</dt>
            <dd>{weightLabel(item.weight)}</dd>
            <dt>Hero effect</dt>
            <dd>{item.heroEffect ? "Yes" : "No"}</dd>
            <dt>Licence</dt>
            <dd>{item.licence}</dd>
          </dl>

          <div className="mt-6">
            <details className="m-accordion" id="deps">
              <summary className="m-accordion-trigger">
                <span>
                  Dependencies <span className="m-num ml-1 font-normal text-m-muted">{deps.length}</span>
                </span>
              </summary>
              <div className="pb-4">
                {deps.length ? (
                  <ul className="grid gap-1">
                    {deps.map(([name, range]) => (
                      <li key={name} className="m-code">
                        {name} <span className="text-m-muted">{range}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-m-15 text-m-muted">No npm dependencies beyond React.</p>
                )}
              </div>
            </details>
            <details className="m-accordion" id="changes">
              <summary className="m-accordion-trigger">
                <span>
                  Changes from upstream <span className="m-num ml-1 font-normal text-m-muted">{item.changes.length}</span>
                </span>
              </summary>
              <div className="pb-4">
                {item.changes.length ? (
                  <ul className="grid list-disc gap-2 pl-5 text-m-15">
                    {item.changes.map((change) => (
                      <li key={change}>{change}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-m-15 text-m-muted">Copied without changes.</p>
                )}
              </div>
            </details>
          </div>

          {"repo" in item.source && (
            <a href={item.source.repo} className="m-link mt-5 inline-block text-m-15" {...ext}>
              Open upstream repo
            </a>
          )}
        </aside>
      </div>
    </article>
  );
}
