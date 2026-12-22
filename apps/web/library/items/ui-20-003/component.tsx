export interface RoomFact {
  label: string;
  value: string;
}

export interface RoomFactStripProps {
  price: string;
  title: string;
  href: string;
  facts: [RoomFact, RoomFact, RoomFact];
  imageSrc: string;
  imageAlt?: string;
  width: number;
  height: number;
}

export default function RoomFactStrip({
  price,
  title,
  href,
  facts,
  imageSrc,
  imageAlt = "",
  width,
  height,
}: RoomFactStripProps) {
  return (
    <article
      className="relative overflow-hidden rounded-xl bg-white ring-1 ring-gray-200 transition-shadow hover:shadow-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-indigo-600"
    >
      <img
        alt={imageAlt}
        src={imageSrc}
        width={width}
        height={height}
        className="aspect-4/3 w-full object-cover"
      />
      <div className="p-5">
        <p className="text-2xl font-semibold text-gray-900">{price}</p>
        <h3 className="mt-1 text-sm text-gray-600">
          <a href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {title}
          </a>
        </h3>
        <dl className="mt-4 flex gap-6 border-t border-gray-200 pt-4 text-sm">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-gray-500">{fact.label}</dt>
              <dd className="mt-0.5 font-medium text-gray-900">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
