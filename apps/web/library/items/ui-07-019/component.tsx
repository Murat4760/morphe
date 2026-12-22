'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type SVGProps } from 'react';
import { CalendarDays, Users } from 'lucide-react';
import { MotionConfig, motion, useReducedMotion, type Variants } from 'motion/react';

interface NavLink {
  label: string;
  href: string;
}

interface QuickBooking {
  date: string;
  guests: string;
}

interface Hero18Props {
  brandName?: string;
  navLinks?: NavLink[];
  headingPrefix?: string;
  headingMiddle?: string;
  headingHighlight?: string;
  description?: string;
  dateLabel?: string;
  guestsLabel?: string;
  submitLabel?: string;
  formAction?: string;
  initialDate?: string;
  ctaLabel?: string;
  ctaHref?: string;
  backgroundImage?: string;
  onQuickBook?: (booking: QuickBooking) => void;
}

function SiteMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="16" cy="16" r="5" fill="currentColor" />
    </svg>
  );
}

const navLinksDefault: NavLink[] = [
  { label: 'Products', href: '#' },
  { label: 'About', href: '#' },
  { label: 'Features', href: '#' },
  { label: 'Support', href: '#' },
];

const sectionVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.11,
      delayChildren: 0.16,
    },
  },
};

const navVariants: Variants = {
  hidden: { opacity: 0, y: -14, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { type: 'spring', duration: 0.7, bounce: 0 },
  },
};

const skylightVariants: Variants = {
  hidden: { opacity: 0, y: -18, scale: 0.96, filter: 'blur(12px)' },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { type: 'spring', duration: 1.05, bounce: 0 },
  },
};

const riseVariants: Variants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { type: 'spring', duration: 0.75, bounce: 0 },
  },
};

const formVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { type: 'spring', duration: 0.85, bounce: 0 },
  },
};

export default function Hero18({
  brandName = 'Dining room',
  navLinks = navLinksDefault,
  headingPrefix = 'Dinner around',
  headingMiddle = 'the',
  headingHighlight = 'open fire',
  description = 'Seasonal plates, warm bread and a dining room that stays relaxed even when the kitchen is busy.',
  dateLabel = 'Date',
  guestsLabel = 'Guests',
  submitLabel = 'Check tables',
  formAction = '#',
  initialDate,
  ctaLabel = 'Book a table',
  ctaHref = '#',
  backgroundImage,
  onQuickBook,
}: Hero18Props) {
  const uid = useId();
  const rootRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [standaloneReduced, setStandaloneReduced] = useState<boolean | null>(
    shouldReduceMotion ? null : false,
  );

  useEffect(() => {
    if (!shouldReduceMotion) {
      setStandaloneReduced(false);
      return undefined;
    }
    const root = rootRef.current;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setStandaloneReduced(Boolean(media.matches && root && !root.closest('[data-preview-item]')));
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [shouldReduceMotion]);

  const submitQuickBooking = (event: FormEvent<HTMLFormElement>) => {
    if (!onQuickBook) return;
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onQuickBook({
      date: String(data.get('date') ?? ''),
      guests: String(data.get('guests') ?? '2'),
    });
  };

  return (
    <MotionConfig reducedMotion={standaloneReduced ? 'user' : 'never'}>
      <section
        ref={rootRef}
        className="relative isolate min-h-screen overflow-hidden bg-black font-sans text-white antialiased"
      >
        {standaloneReduced === null ? null : (
        <motion.div
          key={standaloneReduced ? 'resting' : 'animated'}
          className="relative flex min-h-screen w-full flex-col overflow-hidden px-5 py-3 sm:px-8 lg:px-9"
          initial={standaloneReduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.35 }}
          variants={sectionVariants}
        >
          {backgroundImage && (
            <>
              <motion.img
                variants={skylightVariants}
                src={backgroundImage}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
              />
              <div className="pointer-events-none absolute inset-0 bg-black/40" />
            </>
          )}

        <motion.nav
          variants={navVariants}
          className="relative z-20 mx-auto flex h-12 w-full max-w-7xl items-center justify-between"
        >
          <a
            href="#"
            className="group inline-flex min-h-10 items-center gap-2.5 text-lg leading-none font-medium tracking-[-0.035em] text-white transition-[opacity,transform] duration-200 ease-out hover:opacity-80 active:scale-[0.96]"
          >
            <SiteMark className="size-8 text-[#a96b5c]" />
            <span className="font-[Georgia,serif]">{brandName}</span>
          </a>

          <div className="hidden items-center gap-10 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="inline-flex min-h-10 items-center text-sm font-normal text-neutral-100/90 transition-[color,transform] duration-200 ease-out hover:text-white active:scale-[0.96]"
              >
                {link.label}
              </a>
            ))}
          </div>

          <a
            href={ctaHref}
            className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-full bg-[#a96b5c] px-5 text-sm font-normal text-white shadow-[inset_0_-4px_12px_0_rgba(0,0,0,0.15),inset_0_4px_12px_0_rgba(255,255,255,0.15),0_0_2px_1px_rgba(0,0,0,0.1),0_2px_4px_0px_rgba(0,0,0,0.1)] ring ring-[#b77767] transition-[background-color,transform] duration-200 ease-out hover:bg-[#b77767] active:scale-[0.96]"
          >
            {ctaLabel}
          </a>
        </motion.nav>

        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center pt-[18.3rem] pb-14 text-center sm:pt-[20.6rem] md:pt-[18.8rem] lg:pt-[18.2rem] 2xl:max-w-7xl">
          <motion.h1
            variants={riseVariants}
            className="max-w-5xl text-[clamp(2.55rem,5vw,6.25rem)] leading-[0.97] font-light tracking-[-0.045em] text-balance text-white 2xl:max-w-7xl"
          >
            <span className="block">{headingPrefix}</span>
            <span className="block">
              {headingMiddle}{' '}
              <span className="font-[Georgia,serif] font-normal tracking-[-0.055em] text-[#a06355] italic">
                {headingHighlight}
              </span>
            </span>
          </motion.h1>

          <motion.p
            variants={riseVariants}
            className="text-md leading-wide mt-4 max-w-lg font-normal text-pretty text-neutral-100/80"
          >
            {description}
          </motion.p>

          <motion.form
            variants={formVariants}
            action={formAction}
            onSubmit={submitQuickBooking}
            aria-label="Quick table booking"
            className="mt-8 flex h-12 w-full max-w-md items-center gap-1.5 rounded-full bg-neutral-100 py-1.5 pr-1 pl-1.5 text-neutral-950 shadow-[0_20px_70px_rgba(0,0,0,0.38),0_0_0_1px_rgba(255,255,255,0.1),inset_0_2px_4px_1px_rgba(255,255,255,4)]"
          >
            <div className="flex min-w-0 flex-1 items-center">
              <CalendarDays
                className="ml-2.5 size-4 shrink-0 text-neutral-500"
                aria-hidden="true"
              />
              <label
                className="grid min-w-0 flex-1 content-center px-2 text-left leading-none"
                htmlFor={`${uid}-date`}
              >
                <span className="text-[0.58rem] font-medium uppercase tracking-[0.08em] text-neutral-500">
                  {dateLabel}
                </span>
                <input
                  id={`${uid}-date`}
                  name="date"
                  type="date"
                  required
                  defaultValue={initialDate}
                  className="mt-0.5 min-w-0 bg-transparent text-sm font-normal text-neutral-700 focus:outline-none"
                />
              </label>
            </div>
            <span aria-hidden="true" className="h-7 w-px shrink-0 bg-neutral-300" />
            <div className="flex shrink-0 items-center">
              <Users className="size-4 shrink-0 text-neutral-500" aria-hidden="true" />
              <label
                className="grid content-center px-2 text-left leading-none"
                htmlFor={`${uid}-guests`}
              >
                <span className="text-[0.58rem] font-medium uppercase tracking-[0.08em] text-neutral-500">
                  {guestsLabel}
                </span>
                <select
                  id={`${uid}-guests`}
                  name="guests"
                  defaultValue="2"
                  className="mt-0.5 bg-transparent text-sm font-normal text-neutral-700 focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6].map((count) => (
                    <option key={count} value={count}>
                      {count}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex min-h-10.5 shrink-0 items-center justify-center rounded-full bg-[#a96b5c] px-5 text-sm font-normal text-white shadow-[inset_0_-4px_12px_0_rgba(0,0,0,0.15),inset_0_4px_12px_0_rgba(255,255,255,0.15),0_0_2px_1px_rgba(0,0,0,0.1),0_2px_4px_0px_rgba(0,0,0,0.1)] ring ring-[#b77767] transition-[background-color,transform] duration-200 ease-out hover:bg-[#b77767] active:scale-[0.96]"
            >
              {submitLabel}
            </button>
          </motion.form>
        </div>
        </motion.div>
        )}
      </section>
    </MotionConfig>
  );
}
