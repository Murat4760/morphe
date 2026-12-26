"use client";

import { useEffect, useRef } from "react";

import "./ribbon-banner-title.css";

type RibbonBannerTitleProps = {
  text: string;
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  className?: string;
};

export default function RibbonBannerTitle({
  text,
  as: TitleTag = "h2",
  className = "",
}: RibbonBannerTitleProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const banner = bannerRef.current;
    const left = leftRef.current;
    const right = rightRef.current;
    const center = centerRef.current;
    const title = textRef.current;
    if (!root || !banner || !left || !right || !center || !title) return undefined;

    const fit = () => {
      root.style.setProperty("--rbt-fit", "1");
      const style = window.getComputedStyle(center);
      const centerPadding = Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.paddingRight);
      const available = banner.clientWidth - left.clientWidth - right.clientWidth - centerPadding;
      const needed = Math.max(1, title.scrollWidth);
      const scale = Math.min(1, Math.max(0.58, available / needed));
      root.style.setProperty("--rbt-fit", scale.toFixed(3));
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(banner);
    return () => observer.disconnect();
  }, [text]);

  return (
    <div ref={rootRef} className={`rbt ${className}`.trim()}>
      <div ref={bannerRef} className="rbt-banner">
        <div ref={leftRef} className="rbt-tail rbt-tail-left" aria-hidden="true">
          <svg viewBox="0 0 48 56" focusable="false">
            <path
              className="rbt-tail-main"
              d="M48 8 C36 4 16 5 2 12 L10 28 L2 44 C16 51 36 52 48 48 Z"
            />
            <path className="rbt-tail-fold" d="M48 8 L39 28 L48 48 Z" />
            <path className="rbt-tail-edge" d="M4 13 C17 8 34 7 46 10" />
          </svg>
        </div>

        <div ref={centerRef} className="rbt-center">
          <svg className="rbt-center-shape" viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M0 4 C24 0 76 0 100 4 L100 32 C76 36 24 36 0 32 Z" />
            <path className="rbt-center-edge" d="M1 5 C25 1.4 75 1.4 99 5" />
          </svg>
          <TitleTag ref={textRef} className="rbt-title">
            {text}
          </TitleTag>
        </div>

        <div ref={rightRef} className="rbt-tail rbt-tail-right" aria-hidden="true">
          <svg viewBox="0 0 48 56" focusable="false">
            <path
              className="rbt-tail-main"
              d="M0 8 C12 4 32 5 46 12 L38 28 L46 44 C32 51 12 52 0 48 Z"
            />
            <path className="rbt-tail-fold" d="M0 8 L9 28 L0 48 Z" />
            <path className="rbt-tail-edge" d="M44 13 C31 8 14 7 2 10" />
          </svg>
        </div>
      </div>
    </div>
  );
}
