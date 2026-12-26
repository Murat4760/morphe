"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./cover-mosaic.css";

export type CoverMosaicPhoto = {
  src: string;
  alt: string;
  label?: string;
};

type CoverMosaicProps = {
  photos: CoverMosaicPhoto[];
  title?: string;
  eyebrow?: string;
  autoOpen?: boolean;
  autoOpenDelay?: number;
  autoCloseDelay?: number;
  className?: string;
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export default function CoverMosaic({
  photos,
  title = "Photo set",
  eyebrow = "Sample photos",
  autoOpen = false,
  autoOpenDelay = 650,
  autoCloseDelay,
  className = "",
}: CoverMosaicProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(0);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const autoOpenedRef = useRef(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const userTouchedRef = useRef(false);
  const restoreFocusRef = useRef(false);
  const total = photos.length;
  const coverCount = Math.min(5, total);
  const narrowVisible = Math.min(3, total);
  const wideMore = Math.max(0, total - 5);
  const narrowMore = Math.max(0, total - narrowVisible);

  const openSet = useCallback((index: number, fromUser = true) => {
    if (fromUser) userTouchedRef.current = true;
    autoOpenedRef.current = !fromUser;
    triggerRef.current = index;
    setOpen(true);
  }, []);

  const closeSet = useCallback((restoreFocus = true) => {
    userTouchedRef.current = true;
    restoreFocusRef.current = restoreFocus;
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!autoOpen || !total) return undefined;
    const timer = window.setTimeout(() => {
      if (!userTouchedRef.current) openSet(0, false);
    }, Math.max(0, autoOpenDelay));
    return () => window.clearTimeout(timer);
  }, [autoOpen, autoOpenDelay, openSet, total]);

  useEffect(() => {
    // Only move focus for a user's open; a self-demonstration must not steal it from the page.
    if (!open || autoOpenedRef.current) return undefined;
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open || !autoOpenedRef.current || autoCloseDelay === undefined) return undefined;
    const timer = window.setTimeout(() => {
      if (!userTouchedRef.current) setOpen(false);
    }, Math.max(0, autoCloseDelay));
    return () => window.clearTimeout(timer);
  }, [autoCloseDelay, open]);

  useEffect(() => {
    if (open || !restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    // The tiles remount after the set closes, so look the trigger up by index.
    (tileRefs.current[triggerRef.current] ?? tileRefs.current[0])?.focus();
  }, [open]);

  const onSetKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeSet();
    }
  };

  if (!total) {
    return (
      <section className={`cmc ${className}`} aria-label="Cover photo mosaic">
        <div className="cmc-empty">No photos yet.</div>
      </section>
    );
  }

  return (
    <section
      className={`cmc ${className}`}
      aria-label="Cover photo mosaic"
      onPointerDown={() => (userTouchedRef.current = true)}
      onKeyDown={() => (userTouchedRef.current = true)}
      onWheel={() => (userTouchedRef.current = true)}
    >
      <div className="cmc-card">
        {open ? (
          <div className="cmc-set" role="dialog" aria-modal="false" aria-label={`${title}, full photo set`} onKeyDown={onSetKeyDown}>
            <div className="cmc-set-top">
              <div className="cmc-set-heading">
                <p className="cmc-kicker">{eyebrow}</p>
                <h2 className="cmc-title">{title}</h2>
              </div>
              <button ref={closeRef} type="button" className="cmc-close" onClick={() => closeSet()}>
                Close
              </button>
            </div>
            <div className="cmc-scroll" tabIndex={-1}>
              <div className="cmc-photo-grid">
                {photos.map((photo, index) => (
                  <figure className="cmc-photo" data-first={index === 0 ? "true" : "false"} key={`${photo.src}-${index}`}>
                    <img src={photo.src} alt={photo.alt} width={1200} height={900} draggable={false} />
                    <figcaption>{photo.label ?? photo.alt}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="cmc-head">
              <div className="cmc-heading">
                <p className="cmc-kicker">{eyebrow}</p>
                <h2 className="cmc-title">{title}</h2>
              </div>
              <p className="cmc-count">{plural(total, "photo")}</p>
            </div>
            <div className="cmc-mosaic" data-count={coverCount}>
              {photos.slice(0, coverCount).map((photo, index) => {
                const wideCounted = index === 4 && wideMore > 0;
                const narrowCounted = index === 2 && narrowMore > 0;
                // The visible "+N more" differs by width, so the name states the total instead.
                const label =
                  wideCounted || narrowCounted
                    ? `Open the full set of ${plural(total, "photo")}`
                    : `Open the full photo set, starting with ${photo.alt}`;
                return (
                  <button
                    key={`${photo.src}-${index}`}
                    ref={(element) => {
                      tileRefs.current[index] = element;
                    }}
                    type="button"
                    className="cmc-tile"
                    data-index={index}
                    aria-label={label}
                    onClick={() => openSet(index)}
                  >
                    <img src={photo.src} alt="" width={1200} height={900} draggable={false} />
                    {wideCounted && (
                      <span className="cmc-more cmc-more-wide">
                        <strong>+{wideMore}</strong> more
                      </span>
                    )}
                    {narrowCounted && (
                      <span className="cmc-more cmc-more-narrow">
                        <strong>+{narrowMore}</strong> more
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
