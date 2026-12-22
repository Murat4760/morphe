"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./review-photo-strip.css";

export type ReviewPhoto = {
  src: string;
  alt: string;
  label?: string;
};

type ReviewPhotoStripProps = {
  quote: string;
  attribution: string;
  photos: ReviewPhoto[];
  autoOpen?: boolean;
  className?: string;
};

export default function ReviewPhotoStrip({
  quote,
  attribution,
  photos,
  autoOpen = false,
  className = "",
}: ReviewPhotoStripProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerIndexRef = useRef<number | null>(null);
  const restoreFocusRef = useRef(false);
  const userTouchedRef = useRef(false);
  const photoCount = photos.length;
  const viewerOpen = openIndex !== null && openIndex >= 0 && openIndex < photoCount;
  const activePhoto = viewerOpen ? photos[openIndex] : null;

  const openPhoto = useCallback(
    (index: number, fromUser = true) => {
      if (index < 0 || index >= photoCount) return;
      if (fromUser) userTouchedRef.current = true;
      triggerIndexRef.current = index;
      setOpenIndex(index);
    },
    [photoCount],
  );

  const closePhoto = () => {
    userTouchedRef.current = true;
    restoreFocusRef.current = true;
    setOpenIndex(null);
  };

  const movePhoto = (step: number) => {
    if (!photoCount) return;
    userTouchedRef.current = true;
    setOpenIndex((current) => {
      if (current === null) return current;
      return (current + step + photoCount) % photoCount;
    });
  };

  useEffect(() => {
    if (!autoOpen || !photoCount) return undefined;
    const timer = window.setTimeout(() => {
      if (!userTouchedRef.current) openPhoto(Math.min(1, photoCount - 1), false);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [autoOpen, openPhoto, photoCount]);

  useEffect(() => {
    if (openIndex !== null && openIndex >= photoCount) setOpenIndex(null);
  }, [openIndex, photoCount]);

  useEffect(() => {
    if (viewerOpen) closeButtonRef.current?.focus();
  }, [viewerOpen]);

  useEffect(() => {
    if (viewerOpen || !restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    const target = (triggerIndexRef.current === null ? null : thumbRefs.current[triggerIndexRef.current]) ?? thumbRefs.current.find(Boolean);
    target?.focus();
  }, [viewerOpen]);

  const onViewerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closePhoto();
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      movePhoto(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      movePhoto(1);
    }
  };

  return (
    <section className={`mo-review-photo ${className}`} aria-label="Review photos">
      <div className="mo-review-photo-inner">
        <div className="mo-review-photo-head">
          <div>
            <p className="mo-review-photo-kicker">Sample guest review</p>
            <h2 className="mo-review-photo-title">Plates worth remembering</h2>
          </div>
          <p className="mo-review-photo-count">{photoCount} photos</p>
        </div>

        {viewerOpen && activePhoto && openIndex !== null ? (
          <div
            className="mo-review-photo-viewer"
            role="dialog"
            aria-modal="false"
            aria-label={`Photo ${openIndex + 1} of ${photoCount}`}
            onKeyDown={onViewerKeyDown}
          >
            <img
              className="mo-review-photo-large"
              src={activePhoto.src}
              alt={activePhoto.alt}
              width={1200}
              height={900}
              draggable={false}
            />
            <button
              ref={closeButtonRef}
              type="button"
              className="mo-review-photo-control mo-review-photo-close"
              aria-label="Close photo"
              onClick={closePhoto}
            >
              <span aria-hidden="true">×</span>
            </button>
            <button
              type="button"
              className="mo-review-photo-control mo-review-photo-prev"
              aria-label="Previous photo"
              onClick={() => movePhoto(-1)}
            >
              <span aria-hidden="true">‹</span>
            </button>
            <button
              type="button"
              className="mo-review-photo-control mo-review-photo-next"
              aria-label="Next photo"
              onClick={() => movePhoto(1)}
            >
              <span aria-hidden="true">›</span>
            </button>
            <p className="mo-review-photo-caption" aria-live="polite">
              {openIndex + 1} of {photoCount} · {activePhoto.label ?? activePhoto.alt}
            </p>
          </div>
        ) : (
          <>
            <figure className="mo-review-photo-figure">
              <blockquote className="mo-review-photo-quote">“{quote}”</blockquote>
              <figcaption className="mo-review-photo-attribution">{attribution}</figcaption>
            </figure>
            <div className="mo-review-photo-thumbs" role="list" aria-label="Guest photo thumbnails">
              {photos.map((photo, index) => (
                <button
                  key={`${photo.src}-${index}`}
                  ref={(element) => {
                    thumbRefs.current[index] = element;
                  }}
                  type="button"
                  className="mo-review-photo-thumb"
                  aria-label={`Open photo: ${photo.alt}`}
                  onClick={() => openPhoto(index)}
                >
                  <img src={photo.src} alt="" width={1200} height={900} draggable={false} />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
