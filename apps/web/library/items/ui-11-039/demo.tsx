import { HexagonPattern } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <HexagonPattern
        radius={38}
        gap={5}
        hexagons={[[1, 1], [3, 0], [5, 2], [7, 1], [2, 3]]}
        className="fill-plate/25 stroke-steel/35"
      />
      <div className="absolute inset-x-[6cqw] top-[6cqw]">
        <div className="shelf p-[4.5cqw]">
          <p className="font-mono text-[4cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            Dessert menu
          </p>
          <p className="display mt-[2cqw] max-w-[18ch] text-[6.8cqw] leading-none">
            Honey cakes and baked fruit
          </p>
          <div className="mt-[3cqw] space-y-[1.8cqw] text-[4.4cqw] leading-none">
            <p className="flex items-baseline justify-between gap-[3cqw]">
              <span>Honey cake</span>
              <span className="font-mono tabular-nums text-steel">€7</span>
            </p>
            <p className="flex items-baseline justify-between gap-[3cqw]">
              <span>Baked apple</span>
              <span className="font-mono tabular-nums text-steel">€6</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
