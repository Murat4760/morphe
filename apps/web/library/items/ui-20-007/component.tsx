export interface PhotoEssayCoverProps {
  href: string;
  imageSrc: string;
  imageAlt?: string;
  width: number;
  height: number;
  date: string;
  dateTime: string;
  readTime: string;
  title: string;
  excerpt: string;
}

export default function PhotoEssayCover({
  href,
  imageSrc,
  imageAlt = "",
  width,
  height,
  date,
  dateTime,
  readTime,
  title,
  excerpt,
}: PhotoEssayCoverProps) {
  return (
    <div className="@container w-full">
      <article className="relative isolate flex aspect-4/5 flex-col justify-end overflow-hidden rounded-2xl bg-gray-950 p-6 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-indigo-600 @sm:aspect-video">
        <img
          alt={imageAlt}
          src={imageSrc}
          width={width}
          height={height}
          className="absolute inset-0 -z-10 size-full object-cover opacity-70"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-gray-950 via-gray-950/50 to-transparent" />
        <p className="text-sm text-gray-200">
          <time dateTime={dateTime}>{date}</time> · {readTime}
        </p>
        <h3 className="mt-2 text-xl font-semibold text-pretty text-white">
          <a href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {title}
          </a>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm/relaxed text-gray-200">
          {excerpt}
        </p>
      </article>
    </div>
  );
}
