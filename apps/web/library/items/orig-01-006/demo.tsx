import DotLeaderPriceLine from "./component";

const dishes = [
  ["Wood fired lamb flatbread", 18],
  ["Slow baked fish with tomato and brown butter potatoes", 24],
  ["Pistachio baklava", 9],
] as const;

export default function Demo() {
  return (
    <div className="@container h-full w-full bg-paper p-[4cqw] text-ink">
      <section className="shelf w-full p-[3.2cqw]" aria-label="Sample menu prices">
        <div className="flex items-start justify-between gap-[3cqw]">
          <div>
            <p className="font-mono text-[3.7cqw] font-semibold uppercase leading-none tracking-[0.05em] text-steel">Today</p>
            <h2 className="display mt-[1cqw] text-[5.8cqw] leading-none">Menu prices</h2>
          </div>
          <p className="shrink-0 rounded-[1.5cqw] border border-rail bg-paper px-[2cqw] py-[1.2cqw] font-mono text-[3.7cqw] font-semibold leading-none">
            12:00 to 22:00
          </p>
        </div>

        <ul className="mt-[3cqw] space-y-[1.5cqw] [--mo-price-size:4.4cqw]">
          {dishes.map(([name, price]) => (
            <li key={name}>
              <DotLeaderPriceLine name={name} price={price} locale="en-US" currency="USD" />
            </li>
          ))}
        </ul>

      </section>
    </div>
  );
}
