"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { FaBars, FaXmark } from "react-icons/fa6";
import LogoIcon from "./logo-icon";

export interface Hero6NavItem {
  label: string;
  href: string;
}

export interface Hero6TrustedBrand {
  name: string;
  logo?: ReactNode;
}

export interface Hero6Props {
  logo?: ReactNode;
  logoText?: string;
  navItems?: Hero6NavItem[];
  headerCtaText?: string;
  headerCtaHref?: string;
  eyebrow?: string;
  title?: string;
  titleAccent?: string;
  description?: string;
  primaryCtaText?: string;
  primaryCtaHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
  backgroundImage?: string;
  trustedTitle?: string;
  trustedBrands?: Hero6TrustedBrand[];
}

const navItemsDefault: Hero6NavItem[] = [
  { label: "Product", href: "#" },
  { label: "Features", href: "#" },
  { label: "Pages", href: "#" },
  { label: "Use Cases", href: "#" },
  { label: "Contact", href: "#" },
];

const trustedBrandsDefault: Hero6TrustedBrand[] = [];

const container: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.12,
      staggerChildren: 0.1,
    },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 18, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", duration: 0.65, bounce: 0 },
  },
};

function preventPlaceholderHref(href: string, event: MouseEvent<HTMLAnchorElement>) {
  if (href === "#") event.preventDefault();
}

function DottedButton({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.a
      href={href}
      whileTap={{ scale: 0.96 }}
      onClick={(event) => preventPlaceholderHref(href, event)}
      className={`inline-flex min-h-[clamp(1.25rem,6.5cqw,2.5rem)] items-center justify-center rounded-[10px] border border-dashed border-white/80 px-[clamp(0.75rem,4.5cqw,1.5rem)] text-[clamp(0.875rem,5cqw,1.75rem)] leading-none font-semibold text-white shadow-[0_1px_0_rgba(255,255,255,0.18)_inset] outline outline-1 -outline-offset-2 outline-white/10 backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-[border-color,background-color,color,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:border-white hover:bg-white/10 ${className}`}
    >
      {children}
    </motion.a>
  );
}

export function Hero6({
  logo,
  logoText = "Restaurant",
  navItems = navItemsDefault,
  headerCtaText = "Learn More",
  headerCtaHref = "#",
  eyebrow,
  title = "Where Insight Met",
  titleAccent = "Vibrant Visions.",
  description = "Discover products designed to elevate your lifestyle with simplicity, elegance, and innovation.",
  primaryCtaText = "Book a Session",
  primaryCtaHref = "#",
  secondaryCtaText = "Learn More",
  secondaryCtaHref = "#",
  backgroundImage,
  trustedTitle = "",
  trustedBrands = trustedBrandsDefault,
}: Hero6Props) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const showTrusted = Boolean(trustedTitle) || trustedBrands.length > 0;

  return (
    <section className="@container relative flex h-full min-h-full w-full overflow-hidden font-sans text-white antialiased">
      <div className="absolute inset-0 bg-sky-950">
        {backgroundImage ? (
          <img
            src={backgroundImage}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-center opacity-100 outline outline-1 outline-white/10"
          />
        ) : null}
        <div className="absolute inset-0 bg-sky-950/25" />
      </div>

      <div className="relative z-10 flex h-full min-h-full w-full flex-col px-4 py-[clamp(0.375rem,2.2cqw,0.75rem)] @sm:px-8 @lg:px-12">
        <motion.header
          initial={reduceMotion ? false : { opacity: 0, y: -14, filter: "blur(8px)" }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={reduceMotion ? undefined : { once: true, amount: 0.6 }}
          transition={{ type: "spring", duration: 0.6, bounce: 0 }}
          className="flex items-center justify-between"
        >
          <a
            href="#"
            onClick={(event) => preventPlaceholderHref("#", event)}
            className="flex min-h-[clamp(1.25rem,6.5cqw,2.5rem)] items-center justify-center gap-2.5"
          >
            {logo ?? <LogoIcon className="size-[clamp(1.25rem,5cqw,2rem)]" />}
            <span className="text-[clamp(1rem,4.8cqw,1.8rem)] leading-none font-light font-sans tracking-normal text-white">
              {logoText}
              <span className="text-amber-300">.</span>
            </span>
          </a>

          <nav className="hidden items-center gap-[4cqw] @md:flex">
            {navItems.map((navItem) => (
              <a
                key={navItem.label}
                href={navItem.href}
                onClick={(event) => preventPlaceholderHref(navItem.href, event)}
                className="min-h-[clamp(1.25rem,6.5cqw,2.5rem)] content-center text-[clamp(0.875rem,4cqw,1.5rem)] font-normal font-sans text-white/95 transition-colors duration-200 hover:text-amber-200"
              >
                {navItem.label}
              </a>
            ))}
          </nav>

          <div className="hidden @md:block">
            <DottedButton href={headerCtaHref} className="font-sans">
              {headerCtaText}
            </DottedButton>
          </div>

          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen(true)}
            className="flex min-h-[clamp(1.25rem,6.5cqw,2.5rem)] min-w-[clamp(1.25rem,6.5cqw,2.5rem)] items-center justify-center rounded-[10px] border border-dashed border-white/70 text-white backdrop-blur-sm transition-[background-color,transform] duration-200 active:scale-[0.96] @md:hidden"
          >
            <FaBars className="h-4 w-4" aria-hidden="true" />
          </button>
        </motion.header>

        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: -12, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, filter: "blur(6px)" }}
              transition={{ type: "spring", duration: 0.3, bounce: 0 }}
              className="absolute inset-x-4 top-4 z-50 max-h-[calc(100%-2rem)] overflow-y-auto rounded-2xl bg-sky-950/92 p-4 shadow-2xl shadow-sky-950/50 outline-1 outline-white/10 backdrop-blur-xl @md:hidden"
            >
              <div className="flex items-center justify-between pl-3">
                <a
                  href="#"
                  onClick={(event) => preventPlaceholderHref("#", event)}
                  className="flex items-center gap-2.5"
                >
                  {logo ?? <LogoIcon className="size-[clamp(1.25rem,5cqw,2rem)]" />}
                  <span className="text-xl font-medium text-white">
                    {logoText}
                    <span className="text-amber-300">.</span>
                  </span>
                </a>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[clamp(1.25rem,6.5cqw,2.5rem)] min-w-[clamp(1.25rem,6.5cqw,2.5rem)] items-center justify-center rounded-[10px] text-white transition-[background-color,transform] duration-200 hover:bg-white/10 active:scale-[0.96]"
                >
                  <FaXmark className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <nav className="mt-6 grid gap-1">
                {navItems.map((navItem) => (
                  <a
                    key={navItem.label}
                    href={navItem.href}
                    onClick={(event) => {
                      preventPlaceholderHref(navItem.href, event);
                      setMobileMenuOpen(false);
                    }}
                    className="rounded-xl px-3 py-3 text-base font-semibold text-white transition-colors duration-200 hover:bg-white/10"
                  >
                    {navItem.label}
                  </a>
                ))}
              </nav>

              <DottedButton href={headerCtaHref} className="mt-5 w-full">
                {headerCtaText}
              </DottedButton>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          variants={container}
          initial={reduceMotion ? false : "hidden"}
          whileInView={reduceMotion ? undefined : "visible"}
          viewport={reduceMotion ? undefined : { once: true, amount: 0.38 }}
          className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center py-[3cqw] text-center @max-[384px]:py-[2cqw] @max-[384px]:justify-start"
        >
          {eyebrow ? (
            <motion.p
              variants={item}
              className="mb-[2cqw] text-[clamp(0.75rem,3.6cqw,1.25rem)] font-semibold uppercase tracking-[0.12em] text-white/80"
            >
              {eyebrow}
            </motion.p>
          ) : null}
          <motion.h1
            variants={item}
            className="max-w-[90cqw] text-[clamp(1.5rem,10cqw,7rem)] leading-[0.92] font-light tracking-normal text-balance text-white"
          >
            <span className="block tracking-tight">{title}</span>
            <span className="mt-[1.2cqw] block font-serif text-[0.9em] font-normal italic">
              {titleAccent}
            </span>
          </motion.h1>

          {description && (
            <motion.p
              variants={item}
              className="mt-[3.5cqw] max-w-[82cqw] text-[clamp(0.875rem,5cqw,2rem)] leading-[1.3] font-normal text-pretty text-white/90"
            >
              {description}
            </motion.p>
          )}

          <motion.div
            variants={item}
            className="mt-[4cqw] flex flex-wrap items-center justify-center gap-[clamp(0.5rem,3cqw,1rem)]"
          >
            <motion.a
              href={primaryCtaHref}
              whileTap={{ scale: 0.96 }}
              onClick={(event) => preventPlaceholderHref(primaryCtaHref, event)}
              className="inline-flex min-h-[clamp(1.25rem,6.5cqw,2.5rem)] items-center justify-center rounded-[10px] bg-amber-300 px-[clamp(0.75rem,4.5cqw,1.5rem)] text-[clamp(0.875rem,5cqw,1.75rem)] leading-none font-medium font-sans text-sky-950 shadow-[0_1px_0_rgba(255,255,255,0.5)_inset,0_14px_30px_rgba(250,204,21,0.18),inset_0_-1px_0.5px_0_rgba(0,0,0,0.5)] transition-[background-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-amber-200"
            >
              {primaryCtaText}
            </motion.a>

            <DottedButton href={secondaryCtaHref} className="text-[clamp(0.875rem,5cqw,1.75rem)] font-medium font-sans bg-yellow-100/10">
              {secondaryCtaText}
            </DottedButton>
          </motion.div>
        </motion.div>

        {showTrusted ? (
          <motion.div
            variants={container}
            initial={reduceMotion ? false : "hidden"}
            whileInView={reduceMotion ? undefined : "visible"}
            viewport={reduceMotion ? undefined : { once: true, amount: 0.6 }}
            className="mx-auto mb-[3cqw] w-full max-w-4xl text-center"
          >
            {trustedTitle && (
              <motion.p
                variants={item}
                className="text-[clamp(0.875rem,4cqw,1.5rem)] font-light tracking-tight text-white"
              >
                {trustedTitle}
              </motion.p>
            )}

            <motion.div
              variants={item}
              className="mt-5 grid grid-cols-2 items-center justify-items-center gap-x-8 gap-y-4 pb-6 @sm:flex @sm:flex-wrap @sm:justify-center @sm:gap-5"
            >
              {trustedBrands.map((brand) => (
                <span
                  key={brand.name}
                  className="font-sans text-[clamp(1.25rem,5cqw,1.75rem)] leading-none font-bold text-white/75 drop-shadow-[0_1px_8px_rgba(255,255,255,0.18)] truncate"
                >
                  {brand.logo ?? brand.name}
                </span>
              ))}
            </motion.div>
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}

export default Hero6;
