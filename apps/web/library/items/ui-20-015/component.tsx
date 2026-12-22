export interface LegalLink {
  label: string;
  href: string;
}

export interface LegalReturnStripProps {
  copyright: string;
  links: LegalLink[];
  backToTopHref?: string;
  backToTopLabel?: string;
}

export default function LegalReturnStrip({
  copyright,
  links,
  backToTopHref = "#top",
  backToTopLabel = "Back to top",
}: LegalReturnStripProps) {
  return (
    <footer className="@container w-full border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 @sm:flex-row @sm:items-center @sm:justify-between @sm:px-6 @lg:px-8">
        <p className="text-sm text-gray-500">{copyright}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <nav aria-label="Legal">
            <ul className="flex gap-4 text-sm">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-gray-600 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a
            href={backToTopHref}
            className="inline-flex items-center gap-1 py-1.5 text-sm font-medium text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {backToTopLabel}
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              className="size-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
