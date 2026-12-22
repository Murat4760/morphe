export interface RetroWindowNoticeProps {
  eyebrow: string;
  title: string;
  message: string;
  className?: string;
}

export default function RetroWindowNotice({
  eyebrow,
  title,
  message,
  className = "",
}: RetroWindowNoticeProps) {
  return (
    <article
      className={`@container w-full max-w-md border-2 border-black bg-white text-black shadow-[4px_4px_0_0,8px_8px_0_0] shadow-black ${className}`}
    >
      <div className="bg-yellow-200 p-3">
        <div className="flex items-center justify-between">
          <strong className="text-xs/none font-bold uppercase">{eyebrow}</strong>

          <div className="flex gap-1" aria-hidden="true">
            <div className="size-3 border-2 border-black bg-white"></div>
            <div className="size-3 border-2 border-black bg-white"></div>
          </div>
        </div>
      </div>

      <div className="border-t-2 border-black p-[clamp(1rem,4cqw,1.5rem)]">
        <h3 className="text-lg font-semibold">{title}</h3>

        <p className="mt-2 text-sm text-pretty">
          {message}
        </p>
      </div>
    </article>
  );
}
