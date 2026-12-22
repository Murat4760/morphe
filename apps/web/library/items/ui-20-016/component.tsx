"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";

export interface CenteredHeaderLink {
  label: string;
  href: string;
}

export interface CenteredLinksHeaderProps {
  brandLabel?: string;
  brandHref?: string;
  links?: CenteredHeaderLink[];
  primaryAction?: CenteredHeaderLink;
  secondaryAction?: CenteredHeaderLink;
  defaultMenuOpen?: boolean;
  menuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
  className?: string;
}

const defaultLinks: CenteredHeaderLink[] = [
  { label: "About", href: "#" },
  { label: "Careers", href: "#" },
  { label: "History", href: "#" },
  { label: "Services", href: "#" },
  { label: "Projects", href: "#" },
  { label: "Blog", href: "#" },
];

function guardEmptyHash(event: MouseEvent<HTMLAnchorElement>, href: string) {
  if (href === "#") event.preventDefault();
}

export default function CenteredLinksHeader({
  brandLabel = "Home",
  brandHref = "#",
  links = defaultLinks,
  primaryAction = { label: "Login", href: "#" },
  secondaryAction = { label: "Register", href: "#" },
  defaultMenuOpen = false,
  menuOpen,
  onMenuOpenChange,
  className = "",
}: CenteredLinksHeaderProps) {
  const generatedId = useId().replace(/:/g, "");
  const menuId = `mobile-menu-${generatedId}`;
  const rootRef = useRef<HTMLElement>(null);
  const [innerOpen, setInnerOpen] = useState(defaultMenuOpen);
  const open = menuOpen ?? innerOpen;

  const setOpen = (next: boolean) => {
    if (menuOpen === undefined) setInnerOpen(next);
    onMenuOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return undefined;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const outside = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  return (
    <header ref={rootRef} className={`@container relative w-full bg-white text-ink ${className}`}>
      <div className="mx-auto max-w-7xl px-4 @sm:px-6 @lg:px-8">
        <div className="flex h-16 items-center justify-between" data-header-inner>
          <div className="@md:flex @md:items-center @md:gap-12">
            <a className="block text-ink" href={brandHref} onClick={(event) => guardEmptyHash(event, brandHref)}>
              <span className="sr-only">{brandLabel}</span>
              <svg
                className="h-8"
                viewBox="0 0 28 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M0.41 10.3847C1.14777 7.4194 2.85643 4.7861 5.2639 2.90424C7.6714 1.02234 10.6393 0 13.695 0C16.7507 0 19.7186 1.02234 22.1261 2.90424C24.5336 4.7861 26.2422 7.4194 26.98 10.3847H25.78C23.7557 10.3549 21.7729 10.9599 20.11 12.1147C20.014 12.1842 19.9138 12.2477 19.81 12.3047H19.67C19.5662 12.2477 19.466 12.1842 19.37 12.1147C17.6924 10.9866 15.7166 10.3841 13.695 10.3841C11.6734 10.3841 9.6976 10.9866 8.02 12.1147C7.924 12.1842 7.8238 12.2477 7.72 12.3047H7.58C7.4762 12.2477 7.376 12.1842 7.28 12.1147C5.6171 10.9599 3.6343 10.3549 1.61 10.3847H0.41ZM23.62 16.6547C24.236 16.175 24.9995 15.924 25.78 15.9447H27.39V12.7347H25.78C24.4052 12.7181 23.0619 13.146 21.95 13.9547C21.3243 14.416 20.5674 14.6649 19.79 14.6649C19.0126 14.6649 18.2557 14.416 17.63 13.9547C16.4899 13.1611 15.1341 12.7356 13.745 12.7356C12.3559 12.7356 11.0001 13.1611 9.86 13.9547C9.2343 14.416 8.4774 14.6649 7.7 14.6649C6.9226 14.6649 6.1657 14.416 5.54 13.9547C4.4144 13.1356 3.0518 12.7072 1.66 12.7347H0V15.9447H1.61C2.39051 15.924 3.154 16.175 3.77 16.6547C4.908 17.4489 6.2623 17.8747 7.65 17.8747C9.0377 17.8747 10.392 17.4489 11.53 16.6547C12.1468 16.1765 12.9097 15.9257 13.69 15.9447C14.4708 15.9223 15.2348 16.1735 15.85 16.6547C16.9901 17.4484 18.3459 17.8738 19.735 17.8738C21.1241 17.8738 22.4799 17.4484 23.62 16.6547ZM23.62 22.3947C24.236 21.915 24.9995 21.664 25.78 21.6847H27.39V18.4747H25.78C24.4052 18.4581 23.0619 18.886 21.95 19.6947C21.3243 20.156 20.5674 20.4049 19.79 20.4049C19.0126 20.4049 18.2557 20.156 17.63 19.6947C16.4899 18.9011 15.1341 18.4757 13.745 18.4757C12.3559 18.4757 11.0001 18.9011 9.86 19.6947C9.2343 20.156 8.4774 20.4049 7.7 20.4049C6.9226 20.4049 6.1657 20.156 5.54 19.6947C4.4144 18.8757 3.0518 18.4472 1.66 18.4747H0V21.6847H1.61C2.39051 21.664 3.154 21.915 3.77 22.3947C4.908 23.1889 6.2623 23.6147 7.65 23.6147C9.0377 23.6147 10.392 23.1889 11.53 22.3947C12.1468 21.9165 12.9097 21.6657 13.69 21.6847C14.4708 21.6623 15.2348 21.9135 15.85 22.3947C16.9901 23.1884 18.3459 23.6138 19.735 23.6138C21.1241 23.6138 22.4799 23.1884 23.62 22.3947Z"
                  fill="currentColor"
                />
              </svg>
            </a>
          </div>

          <div className="hidden @md:block">
            <nav aria-label="Global" data-desktop-nav>
              <ul className="flex items-center gap-6 text-sm">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      className="text-steel transition hover:text-ink"
                      href={link.href}
                      onClick={(event) => guardEmptyHash(event, link.href)}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="@sm:flex @sm:gap-4">
              <a
                className="rounded-md bg-ink px-5 py-2.5 text-sm font-medium text-paper shadow-sm"
                href={primaryAction.href}
                data-header-primary
                onClick={(event) => guardEmptyHash(event, primaryAction.href)}
              >
                {primaryAction.label}
              </a>

              {secondaryAction ? (
                <div className="hidden @sm:flex">
                  <a
                    className="rounded-md bg-muted px-5 py-2.5 text-sm font-medium text-ink"
                    href={secondaryAction.href}
                    data-header-secondary
                    onClick={(event) => guardEmptyHash(event, secondaryAction.href)}
                  >
                    {secondaryAction.label}
                  </a>
                </div>
              ) : null}
            </div>

            <div className="block @md:hidden">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={menuId}
                className="rounded-sm bg-muted p-2 text-steel transition hover:text-ink"
                onClick={() => setOpen(!open)}
              >
                <span className="sr-only">Toggle menu</span>
                <svg
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  className="size-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
      {open ? (
        <nav
          id={menuId}
          aria-label="Mobile"
          data-mobile-nav
          className="absolute inset-x-0 top-full z-20 m-0 h-auto w-full border-0 border-b border-rail bg-white p-4 shadow-sm @md:hidden"
        >
          <ul className="space-y-1">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  className="block rounded-md px-3 py-2 text-sm text-ink transition hover:bg-muted"
                  href={link.href}
                  onClick={(event) => guardEmptyHash(event, link.href)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
