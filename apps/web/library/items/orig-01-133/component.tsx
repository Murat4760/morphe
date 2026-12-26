"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";

import "./gallery-subject-filter.css";

export type GalleryPhoto = {
  id: string;
  subject: string;
  src: string;
  alt: string;
};

type GallerySubjectFilterProps = {
  photos: GalleryPhoto[];
  autoDemo?: boolean;
  className?: string;
};

type ExitTile = {
  photo: GalleryPhoto;
  left: number;
  top: number;
  width: number;
  height: number;
};

function usePreviewMotion(rootRef: RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const inPreview = Boolean(rootRef.current?.closest("[data-preview-item]"));
      setAllowed(!query.matches || inPreview);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

export default function GallerySubjectFilter({
  photos,
  autoDemo = false,
  className = "",
}: GallerySubjectFilterProps) {
  const rootRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const firstRectsRef = useRef(new Map<string, DOMRect>());
  const animationsRef = useRef(new Set<Animation>());
  const interactedRef = useRef(false);
  const motionAllowed = usePreviewMotion(rootRef);
  const subjects = useMemo(() => [...new Set(photos.map((photo) => photo.subject))], [photos]);
  const [activeSubjects, setActiveSubjects] = useState<string[]>(subjects);
  const [exiting, setExiting] = useState<ExitTile[]>([]);

  useEffect(() => {
    setActiveSubjects((current) => {
      const kept = current.filter((subject) => subjects.includes(subject));
      const missing = subjects.filter((subject) => !kept.includes(subject));
      return kept.length ? kept : missing;
    });
  }, [subjects]);

  const visiblePhotos = useMemo(
    () => photos.filter((photo) => activeSubjects.includes(photo.subject)),
    [activeSubjects, photos],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const photo of photos) map.set(photo.subject, (map.get(photo.subject) ?? 0) + 1);
    return map;
  }, [photos]);

  const cancelAnimations = useCallback(() => {
    for (const animation of animationsRef.current) animation.cancel();
    animationsRef.current.clear();
  }, []);

  useEffect(() => cancelAnimations, [cancelAnimations]);

  useEffect(() => {
    if (!exiting.length) return undefined;
    const timer = window.setTimeout(() => setExiting([]), 240);
    return () => window.clearTimeout(timer);
  }, [exiting]);

  const capturePositions = useCallback(() => {
    const positions = new Map<string, DOMRect>();
    const root = rootRef.current;
    if (!root) return positions;
    root.querySelectorAll<HTMLElement>("[data-gsf-tile]").forEach((element) => {
      const rect = element.getBoundingClientRect();
      const id = element.dataset.gsfTile;
      if (id && rect.width > 0 && rect.height > 0) positions.set(id, rect);
    });
    return positions;
  }, []);

  const applyToggle = useCallback((subject: string) => {
    const current = activeSubjects.includes(subject);
    const nextActive = current
      ? activeSubjects.filter((entry) => entry !== subject)
      : [...activeSubjects, subject];
    const nextVisible = photos.filter((photo) => nextActive.includes(photo.subject));
    const nextIds = new Set(nextVisible.map((photo) => photo.id));

    cancelAnimations();
    if (motionAllowed === true) {
      const firstRects = capturePositions();
      firstRectsRef.current = firstRects;
      const grid = gridRef.current;
      const gridRect = grid?.getBoundingClientRect();
      if (gridRect) {
        const exits = visiblePhotos
          .filter((photo) => !nextIds.has(photo.id))
          .map((photo) => {
            const rect = firstRects.get(photo.id);
            return rect ? {
              photo,
              left: rect.left - gridRect.left,
              top: rect.top - gridRect.top,
              width: rect.width,
              height: rect.height,
            } : null;
          })
          .filter((tile): tile is ExitTile => Boolean(tile));
        setExiting(exits);
      }
    } else {
      firstRectsRef.current = new Map();
      setExiting([]);
    }
    setActiveSubjects(nextActive);
  }, [activeSubjects, cancelAnimations, capturePositions, motionAllowed, photos, visiblePhotos]);

  const applyToggleRef = useRef(applyToggle);
  useEffect(() => {
    applyToggleRef.current = applyToggle;
  }, [applyToggle]);

  useEffect(() => {
    if (!autoDemo || motionAllowed !== true || !subjects.includes("food")) return undefined;
    const timer = window.setTimeout(() => {
      if (!interactedRef.current) applyToggleRef.current("food");
    }, 720);
    return () => window.clearTimeout(timer);
  }, [autoDemo, motionAllowed, subjects]);

  useLayoutEffect(() => {
    const firstRects = firstRectsRef.current;
    firstRectsRef.current = new Map();
    const root = rootRef.current;
    if (!root || !firstRects.size || motionAllowed !== true) return undefined;

    root.querySelectorAll<HTMLElement>("[data-gsf-tile]").forEach((element) => {
      const id = element.dataset.gsfTile;
      const first = id ? firstRects.get(id) : null;
      const last = element.getBoundingClientRect();
      if (first) {
        const dx = first.left - last.left;
        const dy = first.top - last.top;
        if (!dx && !dy) return;
        const animation = element.animate(
          [
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: "translate(0px, 0px)" },
          ],
          { duration: 240, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
        );
        animationsRef.current.add(animation);
        animation.finished
          .then(() => animationsRef.current.delete(animation))
          .catch(() => animationsRef.current.delete(animation));
        return;
      }
      const animation = element.animate(
        [
          { opacity: 0, transform: "scale(0.9)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
      );
      animationsRef.current.add(animation);
      animation.finished
        .then(() => animationsRef.current.delete(animation))
        .catch(() => animationsRef.current.delete(animation));
    });
    return undefined;
  }, [visiblePhotos, motionAllowed]);

  const chooseSubject = (subject: string) => {
    interactedRef.current = true;
    applyToggle(subject);
  };

  const photoWord = visiblePhotos.length === 1 ? "photo" : "photos";

  return (
    <section
      ref={rootRef}
      className={`gsf ${className}`.trim()}
      aria-label="Filter gallery photos by subject"
      onPointerDown={() => {
        interactedRef.current = true;
      }}
      onKeyDown={() => {
        interactedRef.current = true;
      }}
    >
      <div className="gsf-card">
        <header className="gsf-head">
          <h2 className="gsf-title">Gallery subjects</h2>
          <p className="gsf-count" role="status">{visiblePhotos.length} {photoWord} shown</p>
        </header>

        <div className="gsf-chips" aria-label="Subjects">
          {subjects.map((subject) => {
            const active = activeSubjects.includes(subject);
            return (
              <button
                key={subject}
                type="button"
                className="gsf-chip"
                aria-pressed={active}
                data-active={active}
                onClick={() => chooseSubject(subject)}
              >
                <span>{subject}</span>
                <strong>{counts.get(subject) ?? 0}</strong>
              </button>
            );
          })}
        </div>

        <div className="gsf-grid-wrap">
          {visiblePhotos.length ? (
            <ul ref={gridRef} className="gsf-grid" data-sparse={visiblePhotos.length <= 3} aria-label="Filtered photos" tabIndex={0}>
              {visiblePhotos.map((photo, index) => (
                <li
                  key={photo.id}
                  className="gsf-tile"
                  data-gsf-tile={photo.id}
                  data-wide={visiblePhotos.length % 2 === 1 && index === visiblePhotos.length - 1}
                >
                  <img src={photo.src} alt={photo.alt} width={1200} height={900} draggable={false} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="gsf-empty">
              <p>No subjects chosen.</p>
              <p>Turn on food, drinks or room.</p>
            </div>
          )}
          {exiting.length > 0 && (
            <div className="gsf-exit-layer" aria-hidden="true">
              {exiting.map((tile) => (
                <div
                  key={tile.photo.id}
                  className="gsf-exit-tile"
                  style={{ left: tile.left, top: tile.top, width: tile.width, height: tile.height }}
                >
                  <img src={tile.photo.src} alt="" width={1200} height={900} draggable={false} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
