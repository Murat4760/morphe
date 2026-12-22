import { InfinityLoop } from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[5cqw] pt-[8cqw]">
        <section className="shelf flex w-[76cqw] items-center gap-[4.5cqw] px-[5cqw] py-[4cqw]">
          <InfinityLoop className="size-[15cqw] shrink-0 text-ink" />
          <div className="min-w-0">
            <h2 className="text-balance text-[4.5cqw] font-semibold leading-tight">
              Checking tables
            </h2>
            <p className="mt-[1cqw] text-[3.5cqw] leading-snug text-steel">
              19:30 for two tonight
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
