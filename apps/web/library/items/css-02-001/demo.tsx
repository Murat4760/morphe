import { HoverDishRows } from "./component";

const dishes = [
  {
    name: "Leek pie",
    detail: "Herb oil. Milk, wheat.",
    price: "£14",
    actions: [
      { label: "Add", ariaLabel: "Add leek pie" },
      { label: "Note", ariaLabel: "Add a note for leek pie" },
    ],
  },
  {
    name: "Sea bass",
    detail: "Herb rice. Fish.",
    price: "£21",
    actions: [
      { label: "Add", ariaLabel: "Add sea bass" },
      { label: "Note", ariaLabel: "Add a note for sea bass" },
    ],
  },
] as const;

export default function Demo() {
  return (
    <div className="@container flex h-full w-full justify-center bg-paper px-[5cqw] pt-[2.5cqw] text-ink">
      <section className="shelf h-fit w-[90cqw] p-[2.5cqw]">
        <div className="flex items-end justify-between gap-[3cqw]">
          <h2 className="font-display text-[5.5cqw] font-bold leading-none tracking-tight">
            Dinner menu
          </h2>
          <p className="pb-[0.4cqw] font-mono text-[3.4cqw] font-bold uppercase tracking-[0.14em] text-steel">
            5.00-10.30 pm
          </p>
        </div>
        <HoverDishRows dishes={dishes} className="menu-rows mt-[2cqw]" />
      </section>
      <style>{`
        .menu-rows .hover-dish-row:first-child > .show-on-parent-hover {
          display: flex !important;
        }
      `}</style>
    </div>
  );
}
