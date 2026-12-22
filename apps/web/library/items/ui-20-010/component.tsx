interface OffsetInvitationProps {
  eyebrow: string;
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
  imageSrc: string;
  imageAlt: string;
  imageWidth?: number;
  imageHeight?: number;
}

export default function OffsetInvitation({
  eyebrow,
  title,
  description,
  actionLabel,
  actionHref,
  imageSrc,
  imageAlt,
  imageWidth = 1200,
  imageHeight = 800,
}: OffsetInvitationProps) {
  return (
    <section className="overflow-hidden bg-paper py-12 text-ink">
      <div className="mx-auto grid max-w-5xl grid-cols-2 items-center gap-8 px-4">
        <div className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-steel">{eyebrow}</p>

          <h2 className="mt-2 text-3xl font-bold tracking-tight text-pretty">{title}</h2>

          <p className="mt-4 text-pretty text-steel">{description}</p>

          <a
            href={actionHref}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-3 font-medium text-paper transition-colors hover:bg-steel focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            {actionLabel}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              className="size-5"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3" />
            </svg>
          </a>
        </div>

        <div className="relative ps-8 pb-8">
          <div className="absolute inset-y-0 end-0 w-full rounded-2xl bg-plate"></div>
          <img
            src={imageSrc}
            alt={imageAlt}
            width={imageWidth}
            height={imageHeight}
            className="relative aspect-4/3 w-full rounded-2xl object-cover"
          />
        </div>
      </div>
    </section>
  );
}
