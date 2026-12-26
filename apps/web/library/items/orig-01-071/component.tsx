"use client";

import { useId, useMemo, useState } from "react";

import "./reviews-by-occasion.css";

export type OccasionReview = {
  text: string;
  score: number;
};

export type ReviewOccasion = {
  id: string;
  label: string;
  reviews: OccasionReview[];
};

type ReviewsByOccasionProps = {
  occasions: ReviewOccasion[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  title?: string;
  sampleNote?: string;
  className?: string;
};

const scoreFormat = new Intl.NumberFormat("en-GB", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

function cleanScore(score: number) {
  if (!Number.isFinite(score)) return 0;
  return Math.min(5, Math.max(0, score));
}

export default function ReviewsByOccasion({
  occasions,
  value,
  defaultValue,
  onValueChange,
  title = "Reviews by occasion",
  sampleNote = "Sample reviews",
  className = "",
}: ReviewsByOccasionProps) {
  const radioName = useId();
  const firstId = occasions[0]?.id ?? "";
  const [internalValue, setInternalValue] = useState(defaultValue ?? firstId);
  const selectedId = value ?? internalValue;
  const selected = occasions.find((occasion) => occasion.id === selectedId) ?? occasions[0];

  const summaries = useMemo(
    () =>
      new Map(
        occasions.map((occasion) => {
          const count = occasion.reviews.length;
          const total = occasion.reviews.reduce((sum, review) => sum + cleanScore(review.score), 0);
          return [
            occasion.id,
            {
              count,
              average: count >= 3 ? total / count : null,
            },
          ];
        }),
      ),
    [occasions],
  );

  const choose = (id: string) => {
    if (value === undefined) setInternalValue(id);
    onValueChange?.(id);
  };

  if (!occasions.length || !selected) {
    return (
      <section className={`rbo ${className}`.trim()} aria-label={title}>
        <div className="rbo-card rbo-empty">No sample reviews are available.</div>
      </section>
    );
  }

  const selectedSummary = summaries.get(selected.id) ?? { count: selected.reviews.length, average: null };
  const shownQuotes = selected.reviews.slice(0, 2);

  return (
    <section className={`rbo ${className}`.trim()} aria-label={title}>
      <div className="rbo-card">
        <div className="rbo-head">
          <h2>{title}</h2>
          <p>{sampleNote}</p>
        </div>

        <div className="rbo-options" role="radiogroup" aria-label="Filter reviews by occasion">
          {occasions.map((occasion) => {
            const active = occasion.id === selected.id;
            return (
              <label className="rbo-option" data-active={active} key={occasion.id}>
                <input
                  type="radio"
                  name={radioName}
                  value={occasion.id}
                  checked={active}
                  onChange={() => choose(occasion.id)}
                />
                <span>{occasion.label}</span>
              </label>
            );
          })}
        </div>

        <div className="rbo-summary" aria-live="polite">
          {selectedSummary.average === null ? (
            <>
              <strong>{selectedSummary.count} sample reviews</strong>{" "}
              <span>Too few for an average</span>
            </>
          ) : (
            <>
              <strong>
                {scoreFormat.format(selectedSummary.average)}
                <small> / 5</small>
              </strong>{" "}
              <span>{selectedSummary.count} sample reviews</span>
            </>
          )}
        </div>

        <div className="rbo-quotes" key={selected.id}>
          {shownQuotes.map((review) => (
            <figure className="rbo-quote" key={review.text}>
              <blockquote>
                <p>“{review.text}”</p>
              </blockquote>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
