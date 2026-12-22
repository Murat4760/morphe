export interface WorkshopDateTileProps {
  month: string;
  day: string;
  title: string;
  href: string;
  datetime: string;
  timeLabel: string;
  detail: string;
}

export default function WorkshopDateTile({
  month,
  day,
  title,
  href,
  datetime,
  timeLabel,
  detail,
}: WorkshopDateTileProps) {
  return (
    <article
      className="relative flex gap-4 rounded-xl bg-white p-5 ring-1 ring-gray-200 transition-shadow hover:shadow-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-indigo-600"
    >
      <div
        className="flex size-16 shrink-0 flex-col items-center justify-center rounded-lg bg-indigo-50 text-indigo-700"
      >
        <span className="text-xs font-medium uppercase">{month}</span
        ><span className="text-2xl font-semibold">{day}</span>
      </div>
      <div className="min-w-0">
        <h3 className="font-semibold text-gray-900">
          <a href={href} className="after:absolute after:inset-0 focus-visible:outline-none"
            >{title}</a
          >
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600">
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            className="size-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"
            /></svg
          ><time dateTime={datetime}>{timeLabel}</time>
        </p>
        <p className="mt-1 text-sm text-gray-600">{detail}</p>
      </div>
    </article>
  );
}
