import { AllergenBadges, AllergenLegend } from "./component";

const dishAllergens = ["EGGS"] as const;

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[4cqw] pt-[3cqw] pb-[max(64px,20cqw)] text-[5cqw]">
        <article className="shelf w-full p-[2cqw]">
          <div className="flex items-baseline justify-between gap-[2cqw]">
            <h2 className="text-[1em] font-bold leading-tight">Egg fried rice</h2>
            <span className="text-[0.9em] font-semibold">£8.90</span>
          </div>
          <AllergenBadges keys={dishAllergens} className="mt-[0.8cqw]" />
          <AllergenLegend keys={dishAllergens} heading={null} className="mt-[0.8cqw]" />
        </article>
      </div>
    </div>
  );
}
