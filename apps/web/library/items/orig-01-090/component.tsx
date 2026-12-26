import type { CSSProperties } from "react";

import "./praise-critique-pair.css";

export type PraiseCritiqueEntry = {
  label: string;
  scoreLabel: string;
  month: string;
  quote: string;
  reply: string;
  replyLabel?: string;
  scoreNote?: string;
};

type PraiseCritiquePairProps = {
  title?: string;
  summary?: string;
  praise: PraiseCritiqueEntry;
  critique: PraiseCritiqueEntry;
  className?: string;
};

export default function PraiseCritiquePair({
  title = "Praise and critique",
  summary,
  praise,
  critique,
  className = "",
}: PraiseCritiquePairProps) {
  const entries = [
    { kind: "praise", ...praise },
    { kind: "critique", ...critique },
  ];

  return (
    <section className={`pcp ${className}`.trim()} aria-label={title}>
      <div className="pcp-panel">
        <div className="pcp-head">
          <h2>{title}</h2>
          {summary && <p>{summary}</p>}
        </div>
        <div className="pcp-grid">
          {entries.map((entry, index) => (
            <article
              className="pcp-review"
              data-kind={entry.kind}
              style={{ "--pcp-delay": `${90 + index * 130}ms` } as CSSProperties}
              key={entry.kind}
            >
              <header className="pcp-review-head">
                <p className="pcp-label">{entry.label}</p>
                <p className="pcp-meta">{entry.month}</p>
              </header>
              <div className="pcp-score">
                <strong>{entry.scoreLabel}</strong>
                {entry.scoreNote && <span>{entry.scoreNote}</span>}
              </div>
              <blockquote className="pcp-quote">
                <p>{entry.quote}</p>
              </blockquote>
              <div className="pcp-reply">
                <p className="pcp-reply-label">{entry.replyLabel ?? "House reply"}</p>
                <p className="pcp-reply-text">{entry.reply}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
