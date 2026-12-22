"use client";

import "./drop-cap-story.css";

type DropCapStoryOpenerProps = {
  kicker?: string;
  title?: string;
  paragraph: string;
  leadWords?: number;
  className?: string;
};

export default function DropCapStoryOpener({
  kicker = "From the kitchen",
  title = "A quiet start to service",
  paragraph,
  leadWords = 3,
  className = "",
}: DropCapStoryOpenerProps) {
  const words = paragraph.trim().split(/\s+/).filter(Boolean);
  const count = Math.max(1, Math.min(leadWords, Math.max(1, words.length - 1)));
  const lead = words.slice(0, count).join(" ");
  const rest = paragraph.trim().slice(lead.length);

  return (
    <section className={`mo-dropcap ${className}`} aria-label={title}>
      <article className="mo-dropcap-card">
        <p className="mo-dropcap-kicker">{kicker}</p>
        <h2 className="mo-dropcap-title">{title}</h2>
        <p className="mo-dropcap-copy">
          <span className="mo-dropcap-lead">{lead}</span>
          {rest}
        </p>
      </article>
    </section>
  );
}
