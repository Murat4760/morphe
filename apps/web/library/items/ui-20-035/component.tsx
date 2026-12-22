import type { MouseEvent } from "react";

export interface PhotoFractionPagerProps {
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  getPageHref?: (page: number) => string;
  ariaLabel?: string;
  className?: string;
}

function clampPage(page: number, totalPages: number) {
  if (!Number.isFinite(page)) return 1;
  return Math.min(Math.max(1, Math.round(page)), totalPages);
}

export default function PhotoFractionPager({
  currentPage,
  totalPages,
  onPageChange,
  getPageHref,
  ariaLabel = "Pagination",
  className,
}: PhotoFractionPagerProps) {
  const total = Math.max(1, Math.floor(Number.isFinite(totalPages) ? totalPages : 1));
  const current = clampPage(currentPage, total);
  const previousPage = clampPage(current - 1, total);
  const nextPage = clampPage(current + 1, total);
  const hrefFor = (page: number) => getPageHref?.(page) ?? "#";

  const goTo = (event: MouseEvent<HTMLAnchorElement>, page: number) => {
    if (!onPageChange) return;
    if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    onPageChange(clampPage(page, total));
  };

  return (
    <nav aria-label={ariaLabel} className={className}>
      <ul className="flex justify-center gap-3 text-gray-900">
        <li>
          <a
            href={hrefFor(previousPage)}
            className="grid size-8 place-content-center rounded border border-gray-200 transition-colors hover:bg-gray-50 rtl:rotate-180"
            aria-label="Previous page"
            onClick={(event) => goTo(event, previousPage)}
          >
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              className="size-4"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </a>
        </li>

        <li className="text-sm/8 font-medium tracking-widest">
          {current}/{total}
        </li>

        <li>
          <a
            href={hrefFor(nextPage)}
            className="grid size-8 place-content-center rounded border border-gray-200 transition-colors hover:bg-gray-50 rtl:rotate-180"
            aria-label="Next page"
            onClick={(event) => goTo(event, nextPage)}
          >
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              className="size-4"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </a>
        </li>
      </ul>
    </nav>
  );
}
