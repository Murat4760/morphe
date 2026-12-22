export interface DestinationPostcardProps {
  meta: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt?: string;
  width: number;
  height: number;
  href: string;
  className?: string;
}

export default function DestinationPostcard({
  meta,
  title,
  description,
  imageSrc,
  imageAlt = "",
  width,
  height,
  href,
  className,
}: DestinationPostcardProps) {
  return (
    <article
      className={[
        "relative isolate flex aspect-3/4 flex-col justify-end overflow-hidden rounded-2xl bg-gray-950 p-6 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-indigo-600",
        className,
      ].filter(Boolean).join(" ")}
    >
      <img
        alt={imageAlt}
        src={imageSrc}
        width={width}
        height={height}
        className="absolute inset-0 -z-10 size-full object-cover opacity-80 transition-transform duration-500 hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100"
      />
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-t from-gray-950 via-gray-950/40 to-transparent"
      ></div>
      <p className="text-sm text-gray-200">{meta}</p>
      <h3 className="mt-1 text-2xl font-semibold text-white">
        <a href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
          {title}
        </a>
      </h3>
      <p className="mt-2 text-sm/relaxed text-gray-200">
        {description}
      </p>
    </article>
  );
}
