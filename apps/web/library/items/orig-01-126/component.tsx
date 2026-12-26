"use client";

import "./filled-comment-card.css";

export type CommentCardRow = {
  label: string;
  note?: string;
  ticked?: boolean;
};

type FilledCommentCardProps = {
  rows: CommentCardRow[];
  comment: string;
  tableLabel: string;
  dateLabel: string;
  sampleLabel?: string;
  className?: string;
};

export default function FilledCommentCard({
  rows,
  comment,
  tableLabel,
  dateLabel,
  sampleLabel = "Sample",
  className = "",
}: FilledCommentCardProps) {
  return (
    <article className={`fcc ${className}`.trim()} aria-label="Filled guest comment card">
      <div className="fcc__card">
        <header className="fcc__head">
          <div className="fcc__titlewrap">
            <p className="fcc__kicker">Guest comment card</p>
            <h2 className="fcc__title">Tell us how supper went</h2>
          </div>
          <span className="fcc__sample">{sampleLabel}</span>
        </header>

        <ul className="fcc__rows" aria-label="Marked ratings">
          {rows.map((row, index) => (
            <li className="fcc__row" key={row.label}>
              <span className="fcc__box" aria-hidden="true">
                {row.ticked !== false && (
                  <svg className="fcc__tick" viewBox="0 0 22 22" focusable="false">
                    <path
                      pathLength={1}
                      d="M4.2 11.4c1.5 1.3 2.8 2.7 4 4.2 2-4 5.1-7 9.4-9.5"
                      style={{ animationDelay: `${180 + index * 210}ms` }}
                    />
                  </svg>
                )}
              </span>
              <span className="fcc__rowtext">
                <strong>{row.label}</strong>
                {row.note && <small>{row.note}</small>}
              </span>
            </li>
          ))}
        </ul>

        <figure className="fcc__comment">
          <figcaption>One line for the kitchen</figcaption>
          <blockquote>
            <span className="fcc__commenttext">{comment}</span>
            <svg className="fcc__underline" viewBox="0 0 180 12" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <path pathLength={1} d="M2 7.4C38 3.2 78 10.4 116 6.3c22-2.3 42-1.7 62 1" />
            </svg>
          </blockquote>
        </figure>

        <footer className="fcc__foot">
          <span>{tableLabel}</span>
          <span>{dateLabel}</span>
        </footer>
      </div>
    </article>
  );
}
