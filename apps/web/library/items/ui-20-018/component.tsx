"use client";

export interface RatedDishTileProps {
  name: string;
  href: string;
  imageSrc: string;
  imageAlt?: string;
  imageWidth: number;
  imageHeight: number;
  rating: number;
  reviewCount: number;
  reviewLabel?: string;
  price: string;
}

const ratingFormat = new Intl.NumberFormat("en-GB", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const countFormat = new Intl.NumberFormat("en-GB");

function Star({ filled }: { filled: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="currentColor"
      className={`size-4 shrink-0 ${filled ? "text-amber-400" : "text-gray-300"}`}
    >
      <path
        fillRule="evenodd"
        d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function RatedDishTile({
  name,
  href,
  imageSrc,
  imageAlt = "",
  imageWidth,
  imageHeight,
  rating,
  reviewCount,
  reviewLabel = "reviews",
  price,
}: RatedDishTileProps) {
  const rounded = Math.max(0, Math.min(5, Math.floor(rating)));

  return (
    <article className="group relative overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-gray-200 transition-shadow hover:shadow-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-indigo-600">
      <div className="bg-gray-100">
        <img
          alt={imageAlt}
          src={imageSrc}
          width={imageWidth}
          height={imageHeight}
          className="aspect-square w-full object-cover"
        />
      </div>
      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-900">
          <a
            href={href}
            className="after:absolute after:inset-0 focus-visible:outline-none"
            onClick={href === "#" ? (event) => event.preventDefault() : undefined}
          >
            {name}
          </a>
        </h3>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
              <Star key={index} filled={index < rounded} />
            ))}
          </div>
          <p className="text-sm text-gray-600">
            <span className="sr-only">Rated {ratingFormat.format(rating)} out of 5 from</span>
            <span aria-hidden="true">{ratingFormat.format(rating)} ·</span> {countFormat.format(reviewCount)} {reviewLabel}
          </p>
        </div>
        <p className="mt-2 text-base font-semibold text-gray-900">{price}</p>
      </div>
    </article>
  );
}
