"use client";

import { useId, useState } from "react";
import "./annotated-sample-bill.css";

export type AnnotatedBillLine = {
  id: string;
  label: string;
  amount: string;
  note?: string;
};

export type AnnotatedSampleBillProps = {
  lines?: AnnotatedBillLine[];
  title?: string;
  totalLabel?: string;
  totalAmount?: string;
  activeId?: string | null;
  defaultActiveId?: string | null;
  onActiveChange?: (id: string | null) => void;
  className?: string;
};

const fallbackLines: AnnotatedBillLine[] = [
  { id: "plates", label: "Plates", amount: "£38.00" },
  {
    id: "cover",
    label: "Cover charge",
    amount: "£2.00",
    note: "Bread and table water.",
  },
  {
    id: "service",
    label: "Service",
    amount: "£4.00",
    note: "Shared with the floor team.",
  },
  {
    id: "tax",
    label: "Tax",
    amount: "£3.60",
    note: "Shown before the final total.",
  },
  {
    id: "tip",
    label: "Tip",
    amount: "£4.00",
    note: "A suggestion, not a fixed charge.",
  },
];

export default function AnnotatedSampleBill({
  lines = fallbackLines,
  title = "Sample bill",
  totalLabel = "Total",
  totalAmount = "£51.60",
  activeId,
  defaultActiveId,
  onActiveChange,
  className = "",
}: AnnotatedSampleBillProps) {
  const baseId = useId().replace(/:/g, "");
  const annotated = lines.filter((line) => line.note);
  const firstId = annotated[0]?.id ?? null;
  const [innerActiveId, setInnerActiveId] = useState<string | null>(defaultActiveId ?? firstId);
  const controlled = activeId !== undefined;
  const currentId = controlled ? activeId : innerActiveId;
  const numberById = new Map(annotated.map((line, index) => [line.id, index + 1]));

  const choose = (id: string) => {
    if (!controlled) setInnerActiveId(id);
    onActiveChange?.(id);
  };

  return (
    <section className={`asb ${className}`.trim()} aria-label={title}>
      <div className="asb-safe">
        <div className="asb-card">
          <header className="asb-head">
            <h2>{title}</h2>
            <p>
              <span>{totalLabel}</span> <strong>{totalAmount}</strong>
            </p>
          </header>

          <div className="asb-lines">
            {lines.map((line) => {
              const number = numberById.get(line.id);
              const noteId = `${baseId}-${line.id}-note`;
              if (!number) {
                return (
                  <div className="asb-row asb-row-plain" key={line.id}>
                    <span className="asb-no-mark" aria-hidden="true" />
                    <span className="asb-label">{line.label}</span>
                    <span className="asb-amount">{line.amount}</span>
                  </div>
                );
              }
              const active = currentId === line.id;
              return (
                <button
                  aria-describedby={noteId}
                  aria-pressed={active}
                  className="asb-row asb-rowbutton"
                  data-active={active ? "true" : "false"}
                  key={line.id}
                  onClick={() => choose(line.id)}
                  onFocus={() => choose(line.id)}
                  onMouseEnter={() => choose(line.id)}
                  type="button"
                >
                  <span className="asb-mark" aria-hidden="true">
                    {number}
                  </span>
                  <span className="asb-label">{line.label}</span>
                  <span className="asb-amount">{line.amount}</span>
                </button>
              );
            })}
          </div>

          <ol className="asb-notes" aria-label="Line notes">
            {annotated.map((line) => {
              const number = numberById.get(line.id);
              const active = currentId === line.id;
              return (
                <li className="asb-note" data-active={active ? "true" : "false"} key={line.id}>
                  <span className="asb-note-number" aria-hidden="true">
                    {number}
                  </span>
                  <span id={`${baseId}-${line.id}-note`}>{line.note}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
