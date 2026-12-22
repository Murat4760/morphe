"use client";

import GuestQuotation from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[9cqw] pt-[8cqw]">
        <style>{`
          .quote-demo { width: 82cqw; max-width: none; }
          .quote-demo > figure > svg { width: 6cqw; height: 6cqw; }
          .quote-demo blockquote { margin-top: 2.5cqw; }
          .quote-demo blockquote p { font-size: 5cqw; line-height: 1.12; letter-spacing: -0.02em; }
          .quote-demo figcaption { margin-top: 3cqw; gap: 2cqw; }
          .quote-demo figcaption img { width: 9cqw; height: 9cqw; }
          .quote-demo figcaption p { font-size: 3.4cqw; line-height: 1.12; }
        `}</style>
        <div className="quote-demo">
          <GuestQuotation
            quote="The fish was bright and fresh. Service was calm and quick."
            name="Mina Erdem"
            role="Regular guest"
            imageSrc="/library/samples/02.webp"
            imageAlt="Baked fish with tomato and herbs"
            width={1200}
            height={900}
          />
        </div>
      </div>
    </div>
  );
}
