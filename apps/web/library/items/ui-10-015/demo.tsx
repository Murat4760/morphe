import SquigglyArrow from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center bg-paper text-ink">
      <div className="flex flex-col items-center text-center">
        <p className="whitespace-nowrap text-[5.8cqw] font-medium leading-none tracking-tight">
          Groups of 8+ book by phone.
        </p>
        <div className="mt-[2.2cqw] flex items-center gap-[1.4cqw]">
          <SquigglyArrow
            width={64}
            height={32}
            strokeWidth={4}
            direction="right"
            variant="wavy"
            title={null}
            className="h-auto w-[22.86cqw] shrink-0 text-ink"
          />
            <a
            href="tel:02079461234"
            className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-ink bg-plate px-[5cqw] text-[5.3cqw] font-semibold leading-none tracking-tight shadow-[0_4px_0_var(--color-ink)] transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:translate-y-[2px] active:shadow-[0_2px_0_var(--color-ink)]"
        >
            Call 020 7946 1234
          </a>
        </div>
      </div>
    </div>
  );
}
