import type { Metadata } from "next";
import LibraryBrowser from "@/components/library/LibraryBrowser";
import { items } from "@/library/index.generated";
import { manifestGroups } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Library",
  description: "Interface components for restaurant sites, each running in its own frame.",
};

export default function LibraryPage() {
  return (
    <div className="m-shell m-wrap pt-6 sm:pt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h1 className="m-title text-m-36">Library</h1>
        <p className="text-m-15 text-m-muted">
          <span className="m-num font-normal text-m-muted">{items.length}</span> numbered forms
        </p>
      </div>
      <p className="mt-2 mb-5 max-w-[34rem] text-m-ink-2 sm:mt-3 sm:mb-8">Watch each form run, then add the ones you want to the cart.</p>
      <LibraryBrowser items={items} groups={manifestGroups()} />
    </div>
  );
}
