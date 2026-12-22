import type { MouseEventHandler } from "react";

export interface FlavourSwatch {
  name: string;
  className: string;
}

export interface FlavourSwatchTileProps {
  name: string;
  href: string;
  imageSrc: string;
  imageAlt?: string;
  width: number;
  height: number;
  swatches: FlavourSwatch[];
  price: string;
  imageClassName?: string;
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export default function FlavourSwatchTile({
  name,
  href,
  imageSrc,
  imageAlt = "",
  width,
  height,
  swatches,
  price,
  imageClassName = "aspect-square w-full object-cover",
  className = "",
  onClick,
}: FlavourSwatchTileProps) {
  return (
    <article className={`group relative overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-gray-200 transition-shadow hover:shadow-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-indigo-600 ${className}`}>
      <div className="bg-gray-100">
        <img
          alt={imageAlt}
          src={imageSrc}
          width={width}
          height={height}
          className={imageClassName}
        />
      </div>
      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-900">
          <a href={href} onClick={onClick} className="after:absolute after:inset-0 focus-visible:outline-none">
            {name}
          </a>
        </h3>
        <div className="mt-2 flex items-center gap-2" data-swatch-row>
          <div className="flex -space-x-1" aria-hidden="true" data-swatch-dots>
            {swatches.map((swatch) => (
              <span
                key={swatch.name}
                className={`size-4 rounded-full ring-1 ring-gray-950/15 ${swatch.className}`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-600" data-swatch-names>
            {swatches.map((swatch) => swatch.name).join(", ")}
          </p>
        </div>
        <p className="mt-2 text-base font-semibold text-gray-900" data-swatch-price>
          {price}
        </p>
      </div>
    </article>
  );
}
