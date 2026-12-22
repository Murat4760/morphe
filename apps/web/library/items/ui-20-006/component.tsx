export interface KitchenJournalRowProps {
  topic: string;
  title: string;
  href: string;
  summary: string;
  date: string;
  dateTime: string;
  readTime: string;
  imageSrc: string;
  imageAlt?: string;
  width: number;
  height: number;
}

export default function KitchenJournalRow({
  topic,
  title,
  href,
  summary,
  date,
  dateTime,
  readTime,
  imageSrc,
  imageAlt = "",
  width,
  height,
}: KitchenJournalRowProps) {
  return (
    <div className="@container w-full">
      <article className="relative flex flex-col overflow-hidden rounded-xl bg-white ring-1 ring-gray-200 transition-shadow hover:shadow-lg motion-reduce:transition-none has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-indigo-600 @min-[240px]:flex-row">
        <img
          alt={imageAlt}
          src={imageSrc}
          width={width}
          height={height}
          className="aspect-video w-full object-cover @min-[240px]:aspect-auto @min-[240px]:w-[31cqw] @min-[240px]:shrink-0"
        />
        <div className="p-5">
          <p className="text-sm font-medium text-indigo-600">{topic}</p>
          <h3 className="mt-1 text-lg font-semibold text-gray-900">
            <a href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
              {title}
            </a>
          </h3>
          <p className="mt-2 line-clamp-2 text-sm/relaxed text-gray-600">{summary}</p>
          <p className="mt-4 text-sm text-gray-500">
            <time dateTime={dateTime}>{date}</time> · {readTime}
          </p>
        </div>
      </article>
    </div>
  );
}
