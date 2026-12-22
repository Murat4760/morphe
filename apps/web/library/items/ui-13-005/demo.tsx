"use client";

import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "./component";

function ReviewIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <path d="M8 8h8" />
      <path d="M8 12h5" />
    </svg>
  );
}

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[4cqw] pt-[5cqw] pb-[max(64px,22cqw)]">
      <div className="empty-zoom w-full max-w-[76cqw]">
      <style>{`@container (max-width: 320px) { .empty-zoom { zoom: 0.9; } .empty-zoom [data-slot="empty-description"] { display: none; } }`}</style>
        <Empty className="gap-[3cqw] rounded-[2cqw] border border-dashed border-rail bg-white p-[4cqw]">
          <EmptyHeader className="max-w-none gap-[1.4cqw]">
            <EmptyMedia variant="icon" className="mb-0 size-[11cqw] rounded-[2cqw] bg-secondary text-ink [&_svg]:size-[5.5cqw]">
              <ReviewIcon />
            </EmptyMedia>
            <EmptyTitle className="text-[5.4cqw] leading-tight">No reviews yet</EmptyTitle>
            <EmptyDescription className="text-[4cqw] leading-snug text-steel">
              Dinner service opened this week. Guests can share the first notes after the 19:00 sitting.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="max-w-none gap-[2.5cqw] text-[4cqw]">
            <button type="button" className="btn min-h-11 px-[4cqw] py-[1.5cqw] text-[4.2cqw]">
              Read tonight&apos;s menu
            </button>
          </EmptyContent>
        </Empty>
      </div>
      </div>
    </div>
  );
}
