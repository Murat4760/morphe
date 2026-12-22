import "./assets";
import type {} from "./LICENSE-tabler.md";
import type {} from "./NOTICE.md";
import { SocialIcon, type SocialIconKind } from "./artwork";

export type { SocialIconKind } from "./artwork";
export { SocialIcon } from "./artwork";

export interface SocialLinkItem {
  kind: SocialIconKind;
  href: string;
  /** The visible or screen-reader name of the destination, for example "Instagram". */
  label: string;
  /** Defaults to true for http and https links. */
  external?: boolean;
}

export interface SocialLinksProps {
  links: readonly SocialLinkItem[];
  /** Icon-only links keep their label in aria-label; the default shows the written label. */
  iconOnly?: boolean;
  className?: string;
  linkClassName?: string;
}

/** Static social and review links. The only hover change is colour; there is no motion or network activity. */
export default function SocialLinks({ links, iconOnly = false, className, linkClassName }: SocialLinksProps) {
  if (!links.length) return null;
  return (
    <ul aria-label="Social and review links" className={`flex list-none flex-wrap items-center gap-[0.5em] p-0 ${className ?? ""}`}>
      {links.map((link) => {
        const external = link.external ?? /^https?:\/\//i.test(link.href);
        return (
          <li key={`${link.kind}-${link.href}`}>
            <a
              href={link.href}
              aria-label={iconOnly ? link.label : undefined}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-[0.5em] rounded-md border border-ink bg-white px-[0.65em] py-[0.35em] font-semibold leading-none text-ink no-underline transition-colors hover:border-steel hover:text-steel focus-visible:border-steel focus-visible:text-steel ${
                linkClassName ?? ""
              }`}
            >
              <SocialIcon kind={link.kind} size="1.5em" className="shrink-0" />
              {iconOnly ? <span className="sr-only">{link.label}</span> : <span>{link.label}</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
