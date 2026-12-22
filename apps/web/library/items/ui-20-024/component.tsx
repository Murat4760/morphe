export interface VerticalStorySplitProps {
  title: string;
  description: string;
  imageSrc: string;
  imageAlt?: string;
  width: number;
  height: number;
}

export default function VerticalStorySplit({
  title,
  description,
  imageSrc,
  imageAlt = "",
  width,
  height,
}: VerticalStorySplitProps) {
  return (
    <section className="@container w-full">
      <div className="mx-auto max-w-7xl px-4 py-8 @min-[640px]:px-6 @min-[1024px]:px-8">
        <div className="space-y-4 @min-[768px]:space-y-8">
          <div className="max-w-prose">
            <h2 className="text-2xl font-semibold text-gray-900 @min-[640px]:text-3xl">
              {title}
            </h2>

            <p className="mt-4 text-pretty text-gray-700">
              {description}
            </p>
          </div>

          <img
            src={imageSrc}
            className="rounded"
            alt={imageAlt}
            width={width}
            height={height}
          />
        </div>
      </div>
    </section>
  );
}
