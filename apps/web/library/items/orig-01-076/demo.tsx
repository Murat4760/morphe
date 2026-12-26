import GinghamCloth from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <GinghamCloth checkSize={30} foldAt={69}>
        <div className="box-border flex h-full w-full items-center justify-center px-[4%] pt-[2%] pb-[20%]">
          <div className="shelf w-[88cqw] p-[2.8cqw] text-center">
            <p className="font-mono text-[clamp(0.72rem,2.6cqw,0.9rem)] font-semibold uppercase tracking-[0.08em] text-steel">
              Weekend picnic
            </p>
            <h2 className="display mt-[0.6cqw] text-[clamp(1.3rem,6cqw,2.5rem)] leading-none">
              Cloth lunch for two
            </h2>
            <p className="mx-auto mt-[1.2cqw] max-w-[32ch] text-[clamp(0.8rem,3cqw,1rem)] leading-snug">
              Roast chicken, bean salad, bread and lemonade in one basket.
            </p>
            <div className="mt-[1.4cqw] flex flex-wrap items-center justify-center gap-x-[2cqw] gap-y-[0.7cqw] text-[clamp(0.78rem,2.9cqw,0.95rem)] font-semibold">
              <span>£34 for two</span>
              <span aria-hidden="true">·</span>
              <span>Saturday 12:00–16:00</span>
            </div>
            <p className="mt-[1.1cqw] text-[clamp(0.72rem,2.6cqw,0.86rem)] leading-snug text-steel">
              Contains wheat and milk · 000 000 0000
            </p>
          </div>
        </div>
      </GinghamCloth>
    </div>
  );
}
