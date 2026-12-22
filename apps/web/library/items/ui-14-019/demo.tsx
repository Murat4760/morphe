import ZigZag from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-[4cqw] bottom-[20cqw] top-[3cqw] overflow-hidden rounded-[1.6cqw] border border-rail bg-white shadow-[0_0.7cqw_0_rgba(20,24,26,0.08)]">
        <ZigZag color="var(--color-rail)" size={5} className="h-full">
          <div className="flex h-full items-center justify-center px-[4cqw]">
            <div className="rounded-[1.4cqw] border border-rail bg-white px-[4cqw] py-[2.2cqw] text-center shadow-[0_0.3cqw_0_rgba(20,24,26,0.08)]">
              <p className="font-mono text-[3cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">Today</p>
              <h2 className="mt-[1cqw] text-[6cqw] font-semibold leading-none">Menu</h2>
              <p className="mt-[1.2cqw] text-[3.2cqw] leading-none text-steel">5 courses · £48</p>
            </div>
          </div>
        </ZigZag>
      </div>
    </div>
  );
}
