"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";

import "./instant-photo-develop.css";

type InstantPhotoDevelopProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  developMs?: number;
  autoShakeMs?: number;
  className?: string;
};

function usePreviewAwareReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useLayoutEffect(() => {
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

export default function InstantPhotoDevelop({
  src,
  alt,
  width,
  height,
  caption,
  developMs = 4000,
  autoShakeMs = 0,
  className = "",
}: InstantPhotoDevelopProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const hurryRequestedRef = useRef(false);
  const shakeTimerRef = useRef(0);
  const reduced = usePreviewAwareReducedMotion(rootRef);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (reduced === null) return undefined;
    if (reduced) {
      setStarted(false);
      setDone(true);
      return undefined;
    }
    setDone(false);
    const frame = requestAnimationFrame(() => setStarted(true));
    return () => cancelAnimationFrame(frame);
  }, [reduced]);

  useEffect(() => {
    if (!started || reduced !== false) return undefined;
    const image = imageRef.current;
    const animation = image
      ?.getAnimations()
      .find((entry) => entry instanceof CSSAnimation && entry.animationName === "instant-photo-develop-filter");
    if (!animation) return undefined;

    animationRef.current = animation;
    if (hurryRequestedRef.current) animation.playbackRate = 3.1;
    let finished = false;
    animation.finished
      .then(() => {
        if (!finished) setDone(true);
      })
      .catch(() => {});

    return () => {
      finished = true;
      animation.cancel();
      if (animationRef.current === animation) animationRef.current = null;
    };
  }, [started, reduced]);

  useEffect(() => {
    return () => window.clearTimeout(shakeTimerRef.current);
  }, []);

  const hurry = useCallback(() => {
    if (reduced !== false || done) return;
    hurryRequestedRef.current = true;
    const animation = animationRef.current;
    if (animation && animation.playState !== "finished") animation.playbackRate = 3.1;
    setShaking(true);
    window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setShaking(false), 520);
  }, [done, reduced]);

  useEffect(() => {
    if (!autoShakeMs || reduced !== false || !started) return undefined;
    const timer = window.setTimeout(hurry, autoShakeMs);
    return () => window.clearTimeout(timer);
  }, [autoShakeMs, hurry, reduced, started]);

  const developed = done || reduced === true;
  const status = developed ? `${caption} photo developed` : `${caption} photo developing`;
  const style = { "--develop-ms": `${Math.max(800, developMs)}ms` } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={`instant-photo-develop ${className}`.trim()}
      style={style}
      data-motion={reduced === true ? "reduced" : "full"}
      data-started={started && reduced === false ? "" : undefined}
      data-developed={developed ? "" : undefined}
    >
      <div className="instant-photo-develop__slot" aria-hidden="true">
        <span />
      </div>
      <figure className={`instant-photo-develop__print ${shaking ? "is-shaking" : ""}`}>
        <div className="instant-photo-develop__photo-frame">
          <img
            ref={imageRef}
            className="instant-photo-develop__photo"
            src={src}
            alt={alt}
            width={width}
            height={height}
          />
        </div>
        <figcaption className="instant-photo-develop__caption">
          <span>{caption}</span>
          <button type="button" onClick={hurry} disabled={developed} aria-label={developed ? "Photo developed" : "Shake the print to develop it faster"}>
            {developed ? "Developed" : shaking ? "Shaking…" : "Shake it"}
          </button>
        </figcaption>
      </figure>
      <span className="instant-photo-develop__sr" role="status" aria-live="polite">
        {status}
      </span>
    </div>
  );
}
