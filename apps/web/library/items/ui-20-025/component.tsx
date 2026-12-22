"use client";

export interface VisitSummaryRow {
  label: string;
  value: string;
}

export interface VisitSummaryProps {
  title: string;
  rows: VisitSummaryRow[];
  editLabel?: string;
  onEdit?: () => void;
}

export default function VisitSummary({
  title,
  rows,
  editLabel = "Edit",
  onEdit,
}: VisitSummaryProps) {
  return (
    <div className="visit-summary rounded-xl border border-gray-200 bg-white text-gray-900">
      <div className="flex items-center justify-between gap-4 border-b border-gray-200 px-4 py-3">
        <h2 className="font-semibold text-gray-900">{title}</h2>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex min-h-11 items-center px-1 py-1.5 text-sm font-medium text-indigo-600 underline underline-offset-4 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {editLabel}
          <span className="sr-only"> {title.toLowerCase()}</span>
        </button>
      </div>
      <dl className="divide-y divide-gray-200 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-4">
            <dt className="font-medium text-gray-900">{row.label}</dt>
            <dd className="text-gray-700 sm:col-span-2">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
