"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import "./review-read-more-clamp.css";

type ReviewReadMoreClampProps = {
  text: string;
  lines?: number;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
};

type Metrics = {
  measured: boolean;
  needsClamp: boolean;
  breakIndex: number;
  collapsedHeight: number;
  fullHeight: number;
};

const initialMetrics = (textLength: number): Metrics => ({
  measured: false,
  needsClamp: false,
  breakIndex: textLength,
  collapsedHeight: 0,
  fullHeight: 0,
});

function sameMetrics(a: Metrics, b: Metrics) {
  return (
    a.measured === b.measured &&
    a.needsClamp === b.needsClamp &&
    a.breakIndex === b.breakIndex &&
    Math.abs(a.collapsedHeight - b.collapsedHeight) < 0.5 &&
    Math.abs(a.fullHeight - b.fullHeight) < 0.5
  );
}

function copyTextStyles(source: CSSStyleDeclaration, target: HTMLElement) {
  target.style.fontFamily = source.fontFamily;
  target.style.fontSize = source.fontSize;
  target.style.fontWeight = source.fontWeight;
  target.style.fontStyle = source.fontStyle;
  target.style.fontStretch = source.fontStretch;
  target.style.lineHeight = source.lineHeight;
  target.style.letterSpacing = source.letterSpacing;
  target.style.textTransform = source.textTransform;
  target.style.fontVariantNumeric = source.fontVariantNumeric;
}

export default function ReviewReadMoreClamp({
  text,
  lines = 4,
  defaultExpanded = false,
  expanded,
  onExpandedChange,
  className = "",
}: ReviewReadMoreClampProps) {
  const id = useId();
  const textRef = useRef<HTMLParagraphElement>(null);
  const remainderRef = useRef<HTMLSpanElement>(null);
  const focusTimeoutRef = useRef<number | null>(null);
  const [innerExpanded, setInnerExpanded] = useState(defaultExpanded);
  const [metrics, setMetrics] = useState<Metrics>(() => initialMetrics(text.length));
  const isExpanded = expanded ?? innerExpanded;
  const lineCount = Math.max(1, Math.round(lines));

  useEffect(() => {
    const element = textRef.current;
    if (!element) return undefined;
    let frame = 0;

    const measure = () => {
      const host = element.parentElement;
      if (!host) return;
      const computed = getComputedStyle(element);
      const width = element.getBoundingClientRect().width;
      if (!width) return;

      const mirror = document.createElement("div");
      mirror.className = "review-read-more-clamp__mirror";
      mirror.style.width = `${width}px`;
      copyTextStyles(computed, mirror);
      mirror.textContent = text;
      host.appendChild(mirror);

      const mirrorRect = mirror.getBoundingClientRect();
      const fullHeight = mirrorRect.height;
      const fontSize = Number.parseFloat(computed.fontSize) || 16;
      const lineHeight = Number.parseFloat(computed.lineHeight) || fontSize * 1.2;
      const collapsedHeight = lineHeight * lineCount;
      const needsClamp = fullHeight > collapsedHeight + 1;
      let breakIndex = text.length;

      if (needsClamp) {
        const mirrorText = mirror.firstChild;
        const threshold = mirrorRect.top + collapsedHeight - 1;
        if (mirrorText) {
          const range = document.createRange();
          const words = text.matchAll(/\S+/g);
          for (const match of words) {
            const start = match.index ?? 0;
            const end = start + match[0].length;
            range.setStart(mirrorText, start);
            range.setEnd(mirrorText, end);
            const rects = Array.from(range.getClientRects());
            const bottom = rects.length ? Math.max(...rects.map((rect) => rect.bottom)) : Number.POSITIVE_INFINITY;
            if (bottom > threshold) {
              breakIndex = start;
              break;
            }
          }
          range.detach();
        }
        if (breakIndex >= text.length) breakIndex = Math.max(1, Math.floor(text.length * 0.6));
      }

      mirror.remove();
      const next = {
        measured: true,
        needsClamp,
        breakIndex,
        collapsedHeight,
        fullHeight,
      };
      setMetrics((current) => (sameMetrics(current, next) ? current : next));
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    schedule();
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    if (document.fonts) void document.fonts.ready.then(schedule);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [text, lineCount]);

  useEffect(() => {
    if (!isExpanded && focusTimeoutRef.current !== null) {
      window.clearTimeout(focusTimeoutRef.current);
      focusTimeoutRef.current = null;
    }
  }, [isExpanded]);

  useEffect(() => () => {
    if (focusTimeoutRef.current !== null) window.clearTimeout(focusTimeoutRef.current);
  }, []);

  const setExpanded = (next: boolean) => {
    if (expanded === undefined) setInnerExpanded(next);
    onExpandedChange?.(next);
  };

  const toggle = () => {
    const next = !isExpanded;
    setExpanded(next);
    if (focusTimeoutRef.current !== null) {
      window.clearTimeout(focusTimeoutRef.current);
      focusTimeoutRef.current = null;
    }
    if (next) {
      focusTimeoutRef.current = window.setTimeout(() => {
        focusTimeoutRef.current = null;
        remainderRef.current?.focus({ preventScroll: true });
      }, 180);
    }
  };

  const clamped = metrics.measured && metrics.needsClamp && !isExpanded;
  const breakIndex = metrics.needsClamp ? metrics.breakIndex : text.length;
  const firstPart = text.slice(0, breakIndex);
  const remainder = text.slice(breakIndex);
  const style = {
    "--review-lines": String(lineCount),
    "--review-collapsed-height": `${metrics.collapsedHeight}px`,
    "--review-full-height": `${metrics.fullHeight + 1}px`,
  } as CSSProperties;

  return (
    <div className={`review-read-more-clamp ${className}`.trim()} style={style}>
      <div
        className={[
          "review-read-more-clamp__window",
          metrics.measured && metrics.needsClamp ? "is-measured" : "",
          clamped ? "is-clamped" : "",
        ].filter(Boolean).join(" ")}
      >
        <p
          id={`${id}-text`}
          ref={textRef}
          className={clamped ? "review-read-more-clamp__text is-clamped" : "review-read-more-clamp__text"}
        >
          {firstPart}
          <span ref={remainderRef} tabIndex={-1} className="review-read-more-clamp__remainder">
            {remainder}
          </span>
        </p>
        {clamped && <span className="review-read-more-clamp__fade" aria-hidden="true" />}
      </div>
      {metrics.measured && metrics.needsClamp && (
        <button
          type="button"
          className="review-read-more-clamp__button"
          aria-expanded={isExpanded}
          aria-controls={`${id}-text`}
          onClick={toggle}
        >
          {isExpanded ? "Read less" : "Read more"}
        </button>
      )}
    </div>
  );
}
