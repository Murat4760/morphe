export interface TaggedStoryDigestProps {
  date: string;
  dateTime: string;
  readTime: string;
  title: string;
  href: string;
  summary: string;
  tags: string[];
  className?: string;
}

export default function TaggedStoryDigest({
  date,
  dateTime,
  readTime,
  title,
  href,
  summary,
  tags,
  className,
}: TaggedStoryDigestProps) {
  return (
    <article
      className={[
        "relative rounded-xl bg-white p-6 ring-1 ring-gray-200 transition-shadow hover:shadow-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-indigo-600",
        className,
      ].filter(Boolean).join(" ")}
    >
      <p className="text-sm text-gray-500">
        <time dateTime={dateTime}>{date}</time> · {readTime}
      </p>
      <h3 className="mt-2 text-lg font-semibold text-gray-900">
        <a href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
          {title}
        </a>
      </h3>
      <p className="mt-2 text-sm/relaxed text-gray-600">{summary}</p>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tags">
        {tags.map((tag) => (
          <li
            className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
            key={tag}
          >
            {tag}
          </li>
        ))}
      </ul>
    </article>
  );
}
