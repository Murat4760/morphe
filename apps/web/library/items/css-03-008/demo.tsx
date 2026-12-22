import InkBatchStamp from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .batch-card { position: relative; display: grid; grid-template-columns: 34cqw minmax(0, 1fr); width: 100%; min-height: 41cqw; overflow: hidden; border-radius: 3cqw; background: var(--color-white, #fff); box-shadow: 0 0 0 1px rgba(20,24,26,.12), 0 2cqw 5cqw -3cqw rgba(20,24,26,.35); }
        .batch-photo { width: 100%; height: 100%; object-fit: cover; display: block; }
        .batch-copy { min-width: 0; padding: 4cqw 4cqw 12cqw; }
        .batch-kicker { margin: 0; color: var(--color-steel, #5c666b); font-family: var(--font-mono, monospace); font-size: 3.2cqw; font-weight: 700; letter-spacing: .06em; line-height: 1; text-transform: uppercase; }
        .batch-title { margin: 1.3cqw 0 0; font-size: 5.6cqw; font-weight: 700; letter-spacing: -0.03em; line-height: .98; }
        .batch-detail { margin: 1.6cqw 0 0; color: var(--color-steel, #5c666b); font-size: 3.8cqw; font-weight: 600; line-height: 1.15; }
        .batch-meta { display: flex; gap: 2cqw; margin: 2.4cqw 0 0; font-size: 3.5cqw; font-weight: 700; line-height: 1; }
        .batch-price { color: var(--color-ink, #14181a); font-variant-numeric: tabular-nums; }
        .batch-allergen { color: var(--color-steel, #5c666b); }
        .batch-card .ink-batch-seal { --stamp-delay: 420ms; position: absolute; right: 3.4cqw; bottom: 3.2cqw; padding: 1cqw 2.8cqw 1.2cqw; border-radius: 1.2cqw; }
        .batch-card .ink-batch-seal-word { font-size: 7cqw; }
        .batch-card .ink-batch-seal-detail { font-size: 2.9cqw; }
      `}</style>
      <div className="flex w-full items-start justify-center px-[4cqw] pt-[4cqw]">
        <article className="batch-card" aria-label="Sourdough batch">
          <img alt="Round sourdough loaf" className="batch-photo" height="900" src="/library/samples/09.webp" width="1200" />
          <div className="batch-copy">
            <p className="batch-kicker">Today’s batch</p>
            <h2 className="batch-title">Seed crust sourdough</h2>
            <p className="batch-detail">Out of the oven at 11:30.</p>
            <p className="batch-meta">
              <span className="batch-price">£4.50</span>
              <span className="batch-allergen">Contains gluten</span>
            </p>
          </div>
          <InkBatchStamp detail="11:30" label="Fresh" />
        </article>
      </div>
    </div>
  );
}
