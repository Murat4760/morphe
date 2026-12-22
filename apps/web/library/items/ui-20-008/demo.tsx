import TaggedStoryDigest from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div
        className="flex h-full w-full items-center justify-center px-[5cqw] pb-[20cqw] pt-[4cqw]"
        onClickCapture={(event) => {
          if ((event.target as HTMLElement).closest("a")) event.preventDefault();
        }}
      >
        <style>{`
          .digest-demo { padding: 4.2cqw 4.6cqw; }
          .digest-demo > p:first-child { font-size: 3.7cqw; line-height: 1.2; }
          .digest-demo h3 { margin-top: 1.2cqw; font-size: 5.2cqw; line-height: 1.08; letter-spacing: -0.02em; text-wrap: balance; }
          .digest-demo h3 + p { margin-top: 1.3cqw; font-size: 4.1cqw; line-height: 1.25; }
          .digest-demo ul { margin-top: 2.2cqw; gap: 1.2cqw; }
          .digest-demo li { padding: 0.8cqw 1.7cqw; font-size: 3.5cqw; line-height: 1.15; }
        `}</style>
        <TaggedStoryDigest
          className="digest-demo w-[88cqw]"
          date="18 Dec 2026"
          dateTime="2026-12-18"
          readTime="3 min read"
          title="A short note from the kitchen"
          href="#kitchen-note"
          summary="What changes on the winter menu this week."
          tags={["Menu", "Seasonal"]}
        />
      </div>
    </div>
  );
}
