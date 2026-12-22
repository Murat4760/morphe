export interface WasNowCardProps {
  name: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
  width: number;
  height: number;
  saveLabel: string;
  nowPrice: string;
  wasPrice: string;
}

export default function WasNowCard({
  name,
  href,
  imageSrc,
  imageAlt,
  width,
  height,
  saveLabel,
  nowPrice,
  wasPrice,
}: WasNowCardProps) {
  return (
    <article
      className="group relative overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-gray-200 transition-shadow hover:shadow-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-indigo-600"
    >
      <div className="relative bg-gray-100">
        <img
          alt={imageAlt}
          src={imageSrc}
          width={width}
          height={height}
          className="aspect-square w-full object-cover"
        />
        <p
          className="absolute start-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white"
        >
          {saveLabel}
        </p>
      </div>
      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-900">
          <a href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {name}
          </a>
        </h3>
        <p className="mt-2 flex items-baseline gap-2">
          <span className="sr-only">Now</span>
          <span className="text-base font-semibold text-gray-900">{nowPrice}</span>
          <span className="sr-only">Was</span>
          <del className="text-sm text-gray-500">{wasPrice}</del>
        </p>
      </div>
    </article>
  );
}
