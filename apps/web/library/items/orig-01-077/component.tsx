"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";

import "./thumbnail-rail-viewer.css";

export type ThumbnailRailImage = {
  src: string;
  alt: string;
  label: string;
  caption: string;
  width?: number;
  height?: number;
};

type ThumbnailRailViewerProps = {
  images: ThumbnailRailImage[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  label?: string;
  className?: string;
};

function clampIndex(value: number, length: number) {
  if (!length) return 0;
  return Math.min(length - 1, Math.max(0, value));
}

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function ThumbnailRailViewer({
  images,
  index,
  defaultIndex = 0,
  onIndexChange,
  label = "Photo gallery",
  className = "",
}: ThumbnailRailViewerProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const firstScroll = useRef(true);
  const [innerIndex, setInnerIndex] = useState(() => clampIndex(defaultIndex, images.length));
  const controlled = index !== undefined;
  const activeIndex = clampIndex(controlled ? Number(index) : innerIndex, images.length);
  const activeImage = images[activeIndex];

  useEffect(() => {
    if (!controlled && innerIndex >= images.length && images.length) {
      setInnerIndex(images.length - 1);
    }
  }, [controlled, images.length, innerIndex]);

  useEffect(() => {
    const button = buttonRefs.current[activeIndex];
    if (!button) return;
    if (firstScroll.current) {
      firstScroll.current = false;
      return;
    }
    // Move only the rail: scrollIntoView would also scroll the host page.
    const rail = button.parentElement;
    if (!rail) return;
    const view = rail.getBoundingClientRect();
    const item = button.getBoundingClientRect();
    rail.scrollBy({
      left: Math.min(0, item.left - view.left) + Math.max(0, item.right - view.right),
      top: Math.min(0, item.top - view.top) + Math.max(0, item.bottom - view.bottom),
      behavior: reduced ? "auto" : "smooth",
    });
  }, [activeIndex, reduced]);

  const choose = (nextIndex: number, moveFocus = false) => {
    if (!images.length) return;
    const bounded = clampIndex(nextIndex, images.length);
    if (!controlled) setInnerIndex(bounded);
    onIndexChange?.(bounded);
    if (moveFocus) buttonRefs.current[bounded]?.focus();
  };

  const keydown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = currentIndex + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = currentIndex - 1;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = images.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    choose(nextIndex, true);
  };

  return (
    <section ref={rootRef} className={`trv ${className}`.trim()} aria-label={label}>
      {activeImage ? (
        <div className="trv-layout">
          <figure className="trv-main">
            <div className="trv-photo">
              <img
                key={activeIndex}
                className="trv-image"
                src={activeImage.src}
                alt={activeImage.alt}
                width={activeImage.width ?? 1200}
                height={activeImage.height ?? 900}
                decoding="async"
                draggable={false}
              />
            </div>
            <figcaption className="trv-caption">
              <span className="trv-caption-copy">
                <strong>{activeImage.label}</strong>
                <span aria-hidden="true"> · </span>
                <span>{activeImage.caption}</span>
              </span>
              <span className="trv-count" aria-hidden="true">
                {String(activeIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
              </span>
            </figcaption>
          </figure>

          <div className="trv-rail" role="group" aria-label="Choose a photo">
            {images.map((image, imageIndex) => {
              const selected = imageIndex === activeIndex;
              return (
                <button
                  key={`${image.src}-${imageIndex}`}
                  ref={(element) => {
                    buttonRefs.current[imageIndex] = element;
                  }}
                  type="button"
                  className="trv-thumb"
                  tabIndex={selected ? 0 : -1}
                  aria-current={selected ? "true" : undefined}
                  aria-label={`Show ${image.label}`}
                  onClick={() => choose(imageIndex)}
                  onKeyDown={(event) => keydown(event, imageIndex)}
                >
                  <img
                    src={image.src}
                    alt=""
                    width={image.width ?? 1200}
                    height={image.height ?? 900}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                  <span className="trv-thumb-number" aria-hidden="true">
                    {String(imageIndex + 1).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="trv-sr-only" role="status" aria-atomic="true">
            Showing {activeImage.label}: {activeImage.caption}
          </p>
        </div>
      ) : (
        <div className="trv-empty">No photos yet.</div>
      )}
    </section>
  );
}
