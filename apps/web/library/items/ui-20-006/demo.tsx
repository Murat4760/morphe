import KitchenJournalRow from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .journal-demo { width: 88cqw; }
        .journal-demo article > div { padding: 3.2cqw !important; }
        .journal-demo article > div > p:first-child {
          margin: 0;
          color: var(--color-steel);
          font-size: 3.6cqw !important;
          font-weight: 700 !important;
          letter-spacing: .05em;
          line-height: 1.1 !important;
          text-transform: uppercase;
        }
        .journal-demo h3 {
          margin-top: .8cqw !important;
          font-size: 4.9cqw !important;
          letter-spacing: -.02em;
          line-height: 1.08 !important;
        }
        .journal-demo h3 + p {
          margin-top: 1.2cqw !important;
          font-size: 3.9cqw !important;
          line-height: 1.2 !important;
        }
        .journal-demo h3 + p + p {
          margin-top: 1.5cqw !important;
          font-size: 3.4cqw !important;
          line-height: 1.1 !important;
        }
      `}</style>
      <div className="journal-demo pt-[3cqw]">
        <KitchenJournalRow
          topic="From the kitchen"
          title="Why the flatbread tastes different this week"
          href="#kitchen-journal"
          summary="The repaired oven runs hotter now."
          date="21 Dec 2026"
          dateTime="2026-12-21"
          readTime="2 min read"
          imageSrc="/library/samples/07.webp"
          imageAlt="Pizza in a wood-fired oven"
          width={1200}
          height={900}
        />
      </div>
    </div>
  );
}
