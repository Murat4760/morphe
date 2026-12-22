export interface PairedPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface PairedPhotoInvitationProps {
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
  photos: [PairedPhoto, PairedPhoto];
}

export default function PairedPhotoInvitation({
  title,
  description,
  actionLabel,
  actionHref,
  photos,
}: PairedPhotoInvitationProps) {
  return (
    <div className="@container w-full">
      <section className="mx-auto w-full max-w-screen-2xl px-4 py-8 @sm:px-6 @lg:px-8">
        <div className="grid overflow-hidden rounded-2xl @md:grid-cols-2">
          <div className="flex items-center bg-plate p-8 text-ink @md:p-12 @lg:p-16">
            <div className="w-full max-w-md">
              <h2 className="text-3xl font-bold tracking-tight text-pretty">
                {title}
              </h2>
              <p className="mt-4 text-pretty text-ink/80">
                {description}
              </p>
              <a
                href={actionHref}
                className="mt-8 inline-flex items-center justify-center rounded-lg bg-white px-5 py-3 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {actionLabel}
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2">
            {photos.map((photo) => (
              <img
                key={photo.src}
                alt={photo.alt}
                src={photo.src}
                width={photo.width}
                height={photo.height}
                className="h-40 w-full object-cover @sm:h-56 @md:h-full"
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
