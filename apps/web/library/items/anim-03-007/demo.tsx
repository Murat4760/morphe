import { Wave } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full justify-center bg-paper px-[5cqw] pt-[5cqw] text-ink">
      <section className="shelf h-fit w-[88cqw] p-[4cqw]">
        <div className="flex items-center justify-between gap-[5cqw]">
          <div className="min-w-0">
            <p className="font-mono text-[3.7cqw] font-bold uppercase tracking-[0.18em] text-steel">
              Menu update
            </p>
            <h2 className="mt-[1.4cqw] font-display text-[6.1cqw] font-bold leading-[0.98] tracking-tight">
              Tonight&apos;s list is on the pass
            </h2>
          </div>
          <Wave
            className="h-[10cqw] w-[18cqw] shrink-0 text-ink [--duration:1.15s]"
          />
        </div>
        <div className="mt-[3.5cqw] border-t border-rail pt-[2.5cqw]">
          <p className="text-[4cqw] leading-[1.25] text-steel">
            Wood fired fish, herb rice and citrus salad are being written up.
          </p>
        </div>
      </section>
    </div>
  );
}
