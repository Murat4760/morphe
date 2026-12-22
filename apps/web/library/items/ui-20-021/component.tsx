export interface BakeryStockRowProps {
  name: string;
  description: string;
  stock: string;
  price: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
  width: number;
  height: number;
}

export default function BakeryStockRow({
  name,
  description,
  stock,
  price,
  href,
  imageSrc,
  imageAlt,
  width,
  height,
}: BakeryStockRowProps) {
  return (
    <article className="group relative flex overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-gray-200 transition-shadow hover:shadow-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-indigo-600">
      <div className="w-48 shrink-0 bg-gray-100">
        <img
          alt={imageAlt}
          src={imageSrc}
          width={width}
          height={height}
          className="aspect-square h-full w-full object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-sm font-medium text-gray-900">
          <a href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {name}
          </a>
        </h3>
        <p className="mt-1 text-sm text-pretty text-gray-600">{description}</p>
        <p className="mt-3 text-sm font-medium text-amber-700">{stock}</p>
        <p className="mt-auto pt-3 text-base font-semibold text-gray-900">{price}</p>
      </div>
    </article>
  );
}
