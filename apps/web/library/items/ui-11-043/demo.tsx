import { GridPattern } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <GridPattern
        width={26}
        height={26}
        x={-2}
        y={-3}
        squares={[[2, 1], [6, 0], [9, 2], [4, 3], [11, 4]]}
        className="fill-steel/10 stroke-steel/25"
      />
      <div className="relative z-10 flex h-full flex-col px-[6cqw] pb-[24cqw] pt-[5cqw]">
        <p className="font-mono text-[4cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
          Opening hours
        </p>
        <p className="display mt-[2cqw] max-w-[15ch] text-[7cqw] leading-none">
          Lunch and dinner, Tuesday to Sunday
        </p>
        <div className="mt-[3.5cqw] w-fit border border-rail bg-white/85 px-[3.5cqw] py-[2.8cqw] shadow-[0_1px_0_rgba(20,24,26,0.08)]">
          <p className="text-[4.6cqw] font-semibold leading-none">12:00–22:30</p>
          <p className="mt-[1.5cqw] text-[4.1cqw] leading-snug text-steel">Kitchen closes at 22:00</p>
        </div>
      </div>
    </div>
  );
}
