export interface PickupFact {
  term: string;
  detail: string;
}

export interface CompactPickupFactsProps {
  title: string;
  facts: PickupFact[];
}

export default function CompactPickupFacts({
  title,
  facts,
}: CompactPickupFactsProps) {
  return (
    <div className="mx-auto max-w-xs p-6">
      <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
      <div className="mt-4">
        <dl className="space-y-3 text-sm">
          {facts.map((fact) => (
            <div className="flex items-center justify-between" key={fact.term}>
              <dt className="text-gray-600">{fact.term}</dt>
              <dd className="font-medium text-gray-900">{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
