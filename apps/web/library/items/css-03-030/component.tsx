"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import "./slim-on-scroll-header.css";

export type SlimOnScrollHeaderProps = ComponentPropsWithoutRef<"header"> & {
  scrollerRef: { readonly current: HTMLElement | null };
  children: ReactNode;
};

export default function SlimOnScrollHeader({
  scrollerRef,
  children,
  className = "",
  ...props
}: SlimOnScrollHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    const scroller = scrollerRef.current;
    if (!header || !scroller) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduceHere = () => reduce.matches && !header.closest("[data-preview-item]");
    let last = scroller.scrollTop;
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = scroller.scrollTop;
      header.classList.toggle("is-scrolled", y > 8);
      const dy = y - last;
      if (Math.abs(dy) < 6) return;
      const hide =
        dy > 0 &&
        y > header.offsetHeight * 2 &&
        !reduceHere() &&
        !header.contains(document.activeElement);
      header.classList.toggle("is-hidden", hide);
      last = y;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    const onFocusIn = () => {
      header.classList.remove("is-hidden");
    };
    const onReduceChange = () => {
      if (reduceHere()) header.classList.remove("is-hidden");
      update();
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    header.addEventListener("focusin", onFocusIn);
    reduce.addEventListener("change", onReduceChange);
    update();

    return () => {
      scroller.removeEventListener("scroll", onScroll);
      header.removeEventListener("focusin", onFocusIn);
      reduce.removeEventListener("change", onReduceChange);
    };
  }, [scrollerRef]);

  return (
    <header ref={headerRef} className={`sticky-header ${className}`.trim()} {...props}>
      <div className="sticky-row">{children}</div>
    </header>
  );
}
