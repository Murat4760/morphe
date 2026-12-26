import CleanBreakIngredientLine from "./component";

const ingredients = [
  "white beans",
  "lemon",
  "thyme",
  "smoked garlic",
  "parsley",
  "olive oil",
  "toasted crumbs",
];

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper pb-[18%] text-ink">
      <div className="flex h-full items-start justify-center px-[5cqw] pt-[5cqw]">
        <section className="shelf w-[94cqw] p-[3.4cqw]" aria-label="Sample dish ingredients">
          <div className="flex items-baseline justify-between gap-[3cqw]">
            <h2 className="display text-[6.2cqw] leading-none">White bean plate</h2>
            <p className="shrink-0 font-mono text-[4cqw] font-semibold leading-none tabular-nums">£11</p>
          </div>
          <div className="mt-[2.8cqw] border-y border-rail py-[2.5cqw]">
            <CleanBreakIngredientLine ingredients={ingredients} className="text-[4.25cqw] font-semibold" />
          </div>
          <p className="mt-[2.2cqw] text-[3.8cqw] leading-snug text-steel">
            Served warm with grilled bread.
          </p>
        </section>
      </div>
    </div>
  );
}
