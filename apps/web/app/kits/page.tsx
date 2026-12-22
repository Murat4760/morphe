import type { Metadata } from "next";
import KitBrowser from "@/components/KitBrowser";
import { loadKits, manifestKits } from "@/lib/catalog";

export const metadata: Metadata = { title: "Kits" };

export default function KitsPage() {
  const { kits } = loadKits();
  const planned = Object.fromEntries(manifestKits().map(({ kit, planned }) => [kit, planned]));
  return (
    <div className="m-shell m-wrap pt-6 sm:pt-12">
      <h1 className="m-title text-m-36">Kits</h1>
      <p className="mt-3 mb-8 max-w-[34rem] text-m-ink-2">
        Open a kit to see its evidence, install result and verdicts. Dropped kits stay in the list, in grey.
      </p>
      <KitBrowser kits={kits} planned={planned} />
    </div>
  );
}
