import DietBadges from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center bg-paper px-[4cqw] pt-[5cqw] text-[5cqw] text-ink">
      <section className="shelf w-full p-[2.5cqw]" aria-label="Menu diet key">
        <div className="flex items-baseline justify-between gap-[2cqw]">
          <h2 className="text-[1em] font-bold leading-tight">Menu key</h2>
          <span className="text-[0.75em] font-semibold uppercase tracking-wide text-steel">Demo data</span>
        </div>
        <DietBadges
          diets={["vegan", "vegetarian", "halal", "kosher"]}
          certified={{ halal: true, kosher: true }}
          className="mt-[1.5cqw]"
        />
      </section>
    </div>
  );
}
