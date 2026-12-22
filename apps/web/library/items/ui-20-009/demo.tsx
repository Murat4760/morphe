"use client";

import GuideEntryCard from "./component";

export default function Demo() {
  return (
    <div className="guide-card-demo @container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .guide-card-demo article {
          width: 86cqw;
          padding: 4.3cqw !important;
          border-radius: 2.5cqw !important;
        }
        .guide-card-demo article > span {
          width: 9cqw !important;
          height: 9cqw !important;
          border-radius: 1.7cqw !important;
        }
        .guide-card-demo article > span svg {
          width: 5cqw !important;
          height: 5cqw !important;
        }
        .guide-card-demo h3 {
          margin-top: 2.3cqw !important;
          font-size: 5.1cqw !important;
          line-height: 1.1 !important;
        }
        .guide-card-demo article > p {
          margin-top: 1.3cqw !important;
          font-size: 4cqw !important;
          line-height: 1.22 !important;
        }
        .guide-card-demo article > a {
          margin-top: 2cqw !important;
          gap: 1cqw !important;
          font-size: 4cqw !important;
          line-height: 1.15 !important;
        }
        .guide-card-demo article > a svg {
          width: 3.8cqw !important;
          height: 3.8cqw !important;
        }
      `}</style>
      <div className="flex h-full w-full items-center justify-center px-[7cqw] pb-[max(56px,9cqw)]">
        <GuideEntryCard
          actionLabel="Read the guide"
          description="Order ahead, then collect from the counter when your code is called."
          href="#collecting-your-order"
          title="Collecting your order"
        />
      </div>
    </div>
  );
}
