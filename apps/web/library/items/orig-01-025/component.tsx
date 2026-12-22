"use client";

import { useId, useState } from "react";

import "./original-language-review-toggle.css";

export type OriginalLanguageReview = {
  translatedText: string;
  originalText: string;
  pageLanguage: string;
  pageLanguageLabel: string;
  originalLanguage: string;
  originalLanguageLabel: string;
  meta?: string;
};

type OriginalLanguageReviewToggleProps = {
  review: OriginalLanguageReview;
  title?: string;
  defaultShowOriginal?: boolean;
  showOriginal?: boolean;
  onShowOriginalChange?: (showOriginal: boolean) => void;
  className?: string;
};

export default function OriginalLanguageReviewToggle({
  review,
  title = "Guest review",
  defaultShowOriginal = false,
  showOriginal,
  onShowOriginalChange,
  className = "",
}: OriginalLanguageReviewToggleProps) {
  const headingId = useId();
  const [innerShowOriginal, setInnerShowOriginal] = useState(defaultShowOriginal);
  const isOriginal = showOriginal ?? innerShowOriginal;

  const setShown = (next: boolean) => {
    if (showOriginal === undefined) setInnerShowOriginal(next);
    onShowOriginalChange?.(next);
  };

  const activeLanguageLabel = isOriginal ? review.originalLanguageLabel : review.pageLanguageLabel;
  const activeLanguage = isOriginal ? review.originalLanguage : review.pageLanguage;
  const actionLabel = isOriginal
    ? `Show translation · ${review.pageLanguageLabel}`
    : `Show original · ${review.originalLanguageLabel}`;

  return (
    <article
      className={`original-language-review ${className}`.trim()}
      aria-labelledby={headingId}
      data-version={isOriginal ? "original" : "translation"}
    >
      <header className="original-language-review__header">
        <div className="original-language-review__heading">
          <p className="original-language-review__eyebrow">Sample review</p>
          <h2 id={headingId} className="original-language-review__title">
            {title}
          </h2>
        </div>
        <p className="original-language-review__language" lang={activeLanguage}>
          {activeLanguageLabel}
        </p>
      </header>

      <div className="original-language-review__stage">
        <blockquote
          className="original-language-review__version"
          lang={review.pageLanguage}
          aria-hidden={isOriginal}
          data-hidden={isOriginal}
        >
          <p>{review.translatedText}</p>
        </blockquote>
        <blockquote
          className="original-language-review__version"
          lang={review.originalLanguage}
          aria-hidden={!isOriginal}
          data-hidden={!isOriginal}
        >
          <p>{review.originalText}</p>
        </blockquote>
      </div>

      <footer className="original-language-review__footer">
        {review.meta && <p className="original-language-review__meta">{review.meta}</p>}
        <button
          type="button"
          className="original-language-review__toggle"
          aria-pressed={isOriginal}
          onClick={() => setShown(!isOriginal)}
        >
          {actionLabel}
        </button>
      </footer>
      <p className="original-language-review__sr" role="status">
        {isOriginal
          ? `Showing the original ${review.originalLanguageLabel} review.`
          : `Showing the ${review.pageLanguageLabel} translation.`}
      </p>
    </article>
  );
}
