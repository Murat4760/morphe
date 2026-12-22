import CompactPickupFacts from "./component";

export default function Demo() {
  return (
    <div className="pickup-facts-demo @container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-gray-900">
      <style>{`
        .pickup-facts-demo > div {
          width: 100%;
          max-width: none;
          padding: 4cqw 5cqw;
        }
        .pickup-facts-demo h2 {
          font-size: 5.3cqw;
          line-height: 1.1;
        }
        .pickup-facts-demo h2 + div {
          margin-top: 2.6cqw;
        }
        .pickup-facts-demo dl {
          font-size: 4.8cqw;
          line-height: 1.15;
        }
        .pickup-facts-demo dl > div + div {
          margin-top: 2cqw;
        }
        .pickup-facts-demo dt,
        .pickup-facts-demo dd {
          min-width: 0;
        }
        .pickup-facts-demo dd {
          margin-left: 3cqw;
          text-align: right;
        }
      `}</style>
      <CompactPickupFacts
        title="Pickup"
        facts={[
          { term: "Entrance", detail: "Side door" },
          { term: "Floor", detail: "Ground floor" },
          { term: "Collection window", detail: "17:00–21:30" },
        ]}
      />
    </div>
  );
}
