import type { MouseEvent } from "react";
import { pageNumbers } from "@/lib/library-filter.mjs";

const controlClass = "m-btn m-btn-quiet px-3";
const stillClass = "m-btn pointer-events-none px-3";
const disabledClass = "m-btn m-btn-quiet pointer-events-none border-m-rule px-3 text-m-muted opacity-70";

export default function LibraryPagination({
  page,
  pageCount,
  hrefForPage,
  onPage,
}: {
  page: number;
  pageCount: number;
  hrefForPage: (page: number) => string;
  onPage: (page: number) => void;
}) {
  if (pageCount <= 1) return null;

  const open = (event: MouseEvent<HTMLAnchorElement>, target: number) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onPage(target);
  };

  return (
    <nav aria-label="Library pages" className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-3">
      {page > 1 ? (
        <a href={hrefForPage(page - 1)} onClick={(event) => open(event, page - 1)} className={controlClass}>
          Previous<span className="sr-only"> page</span>
        </a>
      ) : (
        <span className={disabledClass} aria-hidden="true">
          Previous
        </span>
      )}

      <ol className="flex flex-wrap items-center gap-1">
        {pageNumbers(page, pageCount).map((entry, index) =>
          entry === "gap" ? (
            <li key={`gap-${index}`} aria-hidden="true" className="px-1 text-m-muted">
              …
            </li>
          ) : entry === page ? (
            <li key={entry}>
              <span aria-current="page" className={stillClass}>
                {entry}
                <span className="sr-only">, current page</span>
              </span>
            </li>
          ) : (
            <li key={entry}>
              <a href={hrefForPage(entry)} aria-label={`Page ${entry}`} onClick={(event) => open(event, entry)} className={controlClass}>
                {entry}
              </a>
            </li>
          ),
        )}
      </ol>

      {page < pageCount ? (
        <a href={hrefForPage(page + 1)} onClick={(event) => open(event, page + 1)} className={controlClass}>
          Next<span className="sr-only"> page</span>
        </a>
      ) : (
        <span className={disabledClass} aria-hidden="true">
          Next
        </span>
      )}
    </nav>
  );
}
