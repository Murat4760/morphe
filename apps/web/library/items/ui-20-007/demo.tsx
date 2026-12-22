"use client";

import PhotoEssayCover from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full justify-center pt-[2cqw]">
        <style>{`
          .photo-essay-demo article { aspect-ratio: 16 / 9; padding: 4cqw; border-radius: 2.2cqw; }
          .photo-essay-demo article > p:first-of-type { font-size: 4.8cqw; line-height: 1.15; }
          .photo-essay-demo article > h3 { margin-top: 1.4cqw; font-size: 7cqw; line-height: 1.02; }
          .photo-essay-demo article > p:last-of-type { margin-top: 1.4cqw; font-size: 4.8cqw; line-height: 1.28; }
        `}</style>
        <div className="photo-essay-demo w-[88cqw]">
          <PhotoEssayCover
            href="#evening-notes"
            imageSrc="/library/samples/06.webp"
            imageAlt=""
            width={1200}
            height={900}
            date="3 Feb 2027"
            dateTime="2027-02-03"
            readTime="4 min read"
            title="Inside the evening room"
            excerpt="Notes on the menu, the bread and the team behind a quiet dinner service."
          />
        </div>
      </div>
    </div>
  );
}
