import BilingualDishLine from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center overflow-hidden bg-paper px-[3.5%] pb-[56px] text-ink">
      <section className="shelf w-full p-[3cqw]" aria-label="Bilingual menu sample">
        <div className="flex items-start justify-between gap-[2.5cqw]">
          <div className="min-w-0">
            <p className="font-mono text-[2.7cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">Menu sample</p>
            <h2 className="display mt-[1cqw] text-[5.4cqw] leading-none">Dishes in two languages</h2>
          </div>
          <p className="shrink-0 border border-rail bg-paper px-[1.4cqw] py-[0.8cqw] font-mono text-[2.8cqw] font-semibold leading-none">
            12:00 to 22:00
          </p>
        </div>

        <div className="mt-[3cqw] grid gap-[2.1cqw] [--bdl-size:4.05cqw]">
          <BilingualDishLine
            name="Közlenmiş balık"
            nameLang="tr"
            translation="Charred fish"
            translationLang="en"
            price={18.5}
            currency="GBP"
          />
          <BilingualDishLine
            name="سمك مشوي"
            nameLang="ar"
            translation="Grilled fish"
            translationLang="en"
            price={16}
            currency="GBP"
          />
        </div>
      </section>
    </div>
  );
}
