"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import "./blur-up-photo.css";

type BlurUpPhotoProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  dishName: string;
  placeholder: string;
  revealDelayMs?: number;
  className?: string;
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function BlurUpPhoto({
  src,
  alt,
  width,
  height,
  dishName,
  placeholder,
  revealDelayMs = 0,
  className = "",
}: BlurUpPhotoProps) {
  const rootRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const image = imageRef.current;
    if (!image || reduced === null) return undefined;
    const currentImage: HTMLImageElement = image;
    const delayMs = reduced ? 0 : revealDelayMs;
    let cancelled = false;
    setStatus("loading");

    async function reveal() {
      try {
        await currentImage.decode();
        if (delayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
        if (!cancelled) setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    reveal();
    return () => {
      cancelled = true;
    };
  }, [src, revealDelayMs, reduced]);

  const statusText = status === "ready" ? `${dishName} photo loaded` : status === "error" ? `${dishName} photo unavailable` : `${dishName} photo loading`;

  return (
    <figure
      ref={rootRef}
      className={`blur-up-photo ${className}`.trim()}
      style={{ aspectRatio: `${width} / ${height}` }}
      data-state={status}
      data-motion={reduced === true ? "reduced" : "full"}
    >
      <img className="blur-up-photo__placeholder" src={placeholder} width="16" height="12" alt="" aria-hidden="true" />
      {status !== "error" && (
        <img
          ref={imageRef}
          className="blur-up-photo__image"
          src={src}
          alt={alt}
          width={width}
          height={height}
        />
      )}
      {status === "error" && (
        <div className="blur-up-photo__error" role="img" aria-label={`${dishName}, photo unavailable`}>
          <strong>{dishName}</strong>
          <span>Photo unavailable</span>
        </div>
      )}
      <span className="blur-up-photo__sr" role="status" aria-live="polite">
        {statusText}
      </span>
    </figure>
  );
}
