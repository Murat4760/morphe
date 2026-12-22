import WorkshopDateTile from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .workshop-demo article { gap: 4cqw; padding: 4.5cqw; border-radius: 2.6cqw; }
        .workshop-demo article > div:first-child { width: 17cqw; height: 17cqw; border-radius: 2cqw; }
        .workshop-demo article > div:first-child span:first-child { font-size: 3.2cqw; line-height: 1.1; }
        .workshop-demo article > div:first-child span:last-child { font-size: 6.4cqw; line-height: 1; }
        .workshop-demo h3 { font-size: 4.8cqw; line-height: 1.12; text-wrap: balance; }
        .workshop-demo h3 + p { margin-top: 1.7cqw; gap: 1.5cqw; font-size: 3.8cqw; line-height: 1.15; }
        .workshop-demo h3 + p svg { width: 4cqw; height: 4cqw; flex: none; }
        .workshop-demo h3 + p + p { margin-top: 1.3cqw; font-size: 3.8cqw; line-height: 1.15; }
      `}</style>
      <div
        className="workshop-demo mt-[15cqw] w-[92cqw]"
        onClickCapture={(event) => {
          if (event.target instanceof Element && event.target.closest("a")) event.preventDefault();
        }}
      >
        <WorkshopDateTile
          month="Mar"
          day="14"
          title="Bread baking workshop"
          href="#"
          datetime="2026-03-14T10:00"
          timeLabel="Saturday, 10:00"
          detail="Restaurant kitchen · £18"
        />
      </div>
    </div>
  );
}
