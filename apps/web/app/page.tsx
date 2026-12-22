import Link from "next/link";
import type { ReactNode } from "react";
import MorpheWord from "@/components/shell/MorpheWord";
import Strip from "@/components/shell/Strip";
import WrittenChoice from "@/components/shell/WrittenChoice";
import { items, kitNames } from "@/library/index.generated";
import type { Slot } from "@/library/types";
import { formatNumberRanges, loadManifest, lower, manifestGroups, manifestKits } from "@/lib/catalog";

const slots: Slot[] = ["hero", "menu", "gallery", "reviews", "booking", "location", "nav", "footer", "button", "background", "text", "wrapper"];
const title = (value: string) => (value === "3d" ? "3D" : value.charAt(0).toUpperCase() + value.slice(1));

function Proposition({ n, children, beside, under }: { n: string; children: ReactNode; beside?: ReactNode; under?: ReactNode }) {
  return (
    <li className="grid grid-cols-[32px_minmax(0,1fr)] gap-x-3 sm:grid-cols-[56px_minmax(0,1fr)] lg:grid-cols-[48px_minmax(0,34rem)_minmax(0,1fr)] lg:gap-x-4">
      <span className="m-num">{n}</span>
      <div className="min-w-0 max-w-[34rem]">{children}</div>
      {beside && <div className="col-start-2 mt-6 min-w-0 lg:col-start-3 lg:mt-1 lg:pl-12">{beside}</div>}
      {under && <div className="col-start-1 col-end-[-1] mt-8 min-w-0 sm:col-start-2">{under}</div>}
    </li>
  );
}

function Count({ value }: { value: number }) {
  return <span className="m-num font-normal">{value}</span>;
}

export default function Home() {
  const manifest = loadManifest();
  const groups = manifestGroups();
  const kits = manifestKits();
  const here = (match: (category: string, kit: string) => boolean) => items.filter((item) => match(item.category, item.kit)).length;
  const strip = groups.flatMap((group) => items.find((item) => item.category === group.category) ?? []);
  const named = slots.slice(0, 5);

  return (
    <div className="m-shell m-wrap">
      <div className="pt-8 sm:pt-12">
        <MorpheWord />
        <p className="mt-8 max-w-[34rem] text-m-24 text-m-ink-2 sm:mt-10">An open source library of interface components for restaurant and small-business demo sites.</p>
      </div>
      <div className="mt-6 sm:mt-8">
        <Strip entries={strip} />
      </div>

      <ol className="mt-20 grid gap-y-12 sm:mt-28 sm:gap-y-16">
        <Proposition
          n="1"
          beside={
            <table className="w-full max-w-[24rem] text-m-15">
              <caption className="sr-only">Groups of forms</caption>
              <thead>
                <tr className="text-m-muted">
                  <th scope="col" className="pb-2 text-left font-normal">
                    Group
                  </th>
                  <th scope="col" className="pb-2 text-right font-normal">
                    Numbers
                  </th>
                  <th scope="col" className="pb-2 text-right font-normal">
                    Here
                  </th>
                </tr>
              </thead>
              <tbody>
                {groups.map((group) => (
                  <tr key={group.category}>
                    <th scope="row" className="pt-2 text-left font-normal">
                      <Link href={`/library?category=${group.category}`} className="m-link decoration-m-rule hover:decoration-m-ink">
                        {title(group.category)}
                      </Link>
                    </th>
                    <td className="m-num pt-2 text-right font-normal text-m-muted">{formatNumberRanges(group.ranges)}</td>
                    <td className="m-num pt-2 text-right font-normal">{here((category) => category === group.category)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        >
          <p>
            A component is a form. Morphe gives a number to each of <Count value={manifest.count} /> forms, in{" "}
            <Count value={groups.length} /> groups, and no form takes another&apos;s number.
          </p>
          <p className="mt-3">
            <Link href="/library" className="m-link">
              Open the library
            </Link>
          </p>
        </Proposition>

        <Proposition
          n="1.1"
          beside={
            <table className="w-full max-w-[24rem] text-m-15">
              <caption className="sr-only">Kits the forms come from</caption>
              <thead>
                <tr className="text-m-muted">
                  <th scope="col" className="pb-2 text-left font-normal">
                    Kit
                  </th>
                  <th scope="col" className="pb-2 text-right font-normal">
                    Forms
                  </th>
                  <th scope="col" className="pb-2 text-right font-normal">
                    Here
                  </th>
                </tr>
              </thead>
              <tbody>
                {kits.map(({ kit, planned }) => (
                  <tr key={kit}>
                    <th scope="row" className="pt-2 text-left font-normal">
                      <Link href={`/kits/${lower(kit)}`} className="m-link decoration-m-rule hover:decoration-m-ink">
                        {kitNames[kit] ?? kit}
                      </Link>
                    </th>
                    <td className="m-num pt-2 text-right font-normal text-m-muted">{planned}</td>
                    <td className="m-num pt-2 text-right font-normal">{here((_, itemKit) => itemKit === kit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        >
          <p>
            Each form comes from one of <Count value={kits.length} /> kits and keeps its kit&apos;s licence. All but Morphe
            originals are libraries that other people made. Morphe runs the forms in its pages and does not show their source.
          </p>
          <p className="mt-3">
            <Link href="/kits" className="m-link">
              Open the kits
            </Link>
          </p>
        </Proposition>

        <Proposition n="2">
          <p>
            A preview is one appearance of a form. Each frame in the row above shows one, running with words and photos from
            an invented restaurant.
          </p>
        </Proposition>

        <Proposition n="3">
          <p>The cart is a choice. You add forms to it from the row above, from the library or from a form&apos;s own page.</p>
        </Proposition>

        <Proposition n="4" beside={<WrittenChoice all={items} />}>
          <p>
            The master ID is the choice written down: one code for the whole cart. If you mistype one character, the code
            fails with a clear error.
          </p>
        </Proposition>

        <Proposition n="5">
          <p>
            An agent reads the code and puts each form into a page where it fits: {named.join(", ")} or one of{" "}
            <Count value={slots.length - named.length} /> other slots. It restyles each form to that site&apos;s colours
            and fonts.
          </p>
        </Proposition>
      </ol>
    </div>
  );
}
