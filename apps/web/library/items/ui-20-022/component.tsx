export interface GuestQuotationProps {
  quote: string;
  name: string;
  role: string;
  imageSrc: string;
  imageAlt?: string;
  width: number;
  height: number;
}

export default function GuestQuotation({
  quote,
  name,
  role,
  imageSrc,
  imageAlt,
  width,
  height,
}: GuestQuotationProps) {
  return (
    <figure className="@container mx-auto max-w-2xl text-center">
      <svg
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="mx-auto size-8 text-indigo-600"
      >
        <path d="M7.17 6.17A5.5 5.5 0 0 0 3 11.5V18a1 1 0 0 0 1 1h6.5a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1H6.06a3.5 3.5 0 0 1 2.35-2.79 1 1 0 1 0-.62-1.9Zm10 0A5.5 5.5 0 0 0 13 11.5V18a1 1 0 0 0 1 1h6.5a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1h-4.44a3.5 3.5 0 0 1 2.35-2.79 1 1 0 1 0-.62-1.9Z" />
      </svg>

      <blockquote className="mt-4">
        <p className="text-xl font-medium text-pretty text-gray-900 @min-[640px]:text-2xl">
          {quote}
        </p>
      </blockquote>

      <figcaption className="mt-6 flex items-center justify-center gap-3">
        <img
          alt={imageAlt ?? ""}
          src={imageSrc}
          className="size-10 rounded-full object-cover"
          width={width}
          height={height}
        />

        <div className="text-left ltr:text-left rtl:text-right">
          <p className="text-sm font-medium text-gray-900">{name}</p>
          <p className="text-sm text-gray-500">{role}</p>
        </div>
      </figcaption>
    </figure>
  );
}
