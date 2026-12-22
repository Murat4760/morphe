export type CateringComparisonValue = string | boolean;

export interface CateringComparisonColumn {
  name: string;
  note?: string;
  highlighted?: boolean;
}

export interface CateringComparisonRow {
  label: string;
  values: CateringComparisonValue[];
}

export interface CateringComparisonSection {
  title: string;
  rows: CateringComparisonRow[];
}

export interface CateringComparisonProps {
  caption: string;
  columns: CateringComparisonColumn[];
  sections: CateringComparisonSection[];
  captionId?: string;
}

function IncludedMark() {
  return (
    <>
      <svg
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth="2"
        stroke="currentColor"
        className="mx-auto size-5 text-ink"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
      </svg>
      <span className="sr-only">Included</span>
    </>
  );
}

function NotIncluded() {
  return (
    <>
      <span aria-hidden="true" className="text-steel">&mdash;</span>
      <span className="sr-only">Not included</span>
    </>
  );
}

export default function CateringComparison({
  caption,
  columns,
  sections,
  captionId = "CateringComparisonCaption",
}: CateringComparisonProps) {
  const columnCount = columns.length + 1;

  return (
    <div
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
      className="relative overflow-x-auto rounded-lg border border-rail bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
    >
      <table className="w-full text-sm">
        <caption id={captionId} className="px-4 py-4 text-start text-lg font-medium text-ink">
          {caption}
        </caption>

        <thead>
          <tr className="border-t border-rail">
            <td className="w-2/5 px-4 py-3"></td>
            {columns.map((column) => (
              <th
                scope="col"
                className={`px-4 py-3 text-center font-medium text-ink ${column.highlighted ? "bg-plate/20" : ""}`}
                key={column.name}
              >
                {column.name}
                {column.note ? (
                  <span className="mt-1 block text-xs font-normal text-ink">{column.note}</span>
                ) : null}
              </th>
            ))}
          </tr>
        </thead>

        {sections.map((section) => (
          <tbody key={section.title}>
            <tr className="bg-secondary">
              <th
                scope="colgroup"
                colSpan={columnCount}
                className="px-4 py-2 text-start text-sm font-semibold text-ink"
              >
                {section.title}
              </th>
            </tr>

            {section.rows.map((row) => (
              <tr className="border-t border-rail" key={row.label}>
                <th scope="row" className="px-4 py-3 text-start font-medium text-ink">
                  {row.label}
                </th>
                {columns.map((column, index) => {
                  const value = row.values[index];
                  return (
                    <td
                      className={`px-4 py-3 text-center text-ink ${column.highlighted ? "bg-plate/20" : ""}`}
                      key={column.name}
                    >
                      {typeof value === "boolean" ? (value ? <IncludedMark /> : <NotIncluded />) : value}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
