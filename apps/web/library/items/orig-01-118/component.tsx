"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

import "./justified-photo-rows.css";

export type JustifiedPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  sourceWidth?: number;
  sourceHeight?: number;
};

type JustifiedPhotoRowsProps = {
  photos: JustifiedPhoto[];
  rowHeight?: number | string;
  gap?: number | string;
  label?: string;
  className?: string;
};

type Metrics = {
  width: number;
  rowHeight: number;
  gap: number;
};

type PositionedPhoto = JustifiedPhoto & {
  aspect: number;
};

type PhotoRow = {
  photos: PositionedPhoto[];
  height: number;
};

function cssLength(value: number | string, fallback: number) {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) return `${value}px`;
  if (typeof value === "string" && value.trim()) return value;
  return `${fallback}px`;
}

function positiveAspect(photo: JustifiedPhoto) {
  const width = Number.isFinite(photo.width) ? photo.width : 0;
  const height = Number.isFinite(photo.height) ? photo.height : 0;
  return width > 0 && height > 0 ? width / height : 1;
}

function buildRows(photos: JustifiedPhoto[], width: number, targetHeight: number, gap: number): PhotoRow[] {
  const positioned = photos.map((photo) => ({ ...photo, aspect: positiveAspect(photo) }));
  const count = positioned.length;
  if (!count || width <= 0) return [];

  const costs = Array(count + 1).fill(Infinity) as number[];
  const next = Array(count + 1).fill(count) as number[];
  costs[count] = 0;

  for (let first = count - 1; first >= 0; first -= 1) {
    let aspectSum = 0;
    for (let last = first; last < count; last += 1) {
      aspectSum += positioned[last].aspect;
      const photoCount = last - first + 1;
      const usableWidth = Math.max(1, width - gap * (photoCount - 1) - 0.5);
      const height = usableWidth / aspectSum;
      const excess = Math.max(0, height - targetHeight * 1.75, targetHeight * 0.75 - height);
      const outsideTarget = height > targetHeight * 1.75 || height < targetHeight * 0.75;
      const rowCost = (height - targetHeight) ** 2 + excess ** 2 * 25 + (outsideTarget ? 100000 : 0);
      const total = rowCost + costs[last + 1];
      if (total < costs[first]) {
        costs[first] = total;
        next[first] = last + 1;
      }
    }
  }

  const rows: PhotoRow[] = [];
  for (let first = 0; first < count; first = next[first]) {
    const rowPhotos = positioned.slice(first, next[first]);
    const aspectSum = rowPhotos.reduce((sum, photo) => sum + photo.aspect, 0);
    const usableWidth = Math.max(1, width - gap * (rowPhotos.length - 1) - 0.5);
    rows.push({ photos: rowPhotos, height: usableWidth / aspectSum });
  }
  return rows;
}

export default function JustifiedPhotoRows({
  photos,
  rowHeight = 160,
  gap = 8,
  label = "Photo gallery",
  className = "",
}: JustifiedPhotoRowsProps) {
  const rootRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState<Metrics>({ width: 0, rowHeight: 0, gap: 0 });

  useEffect(() => {
    const inner = innerRef.current;
    const probe = probeRef.current;
    if (!inner || !probe) return undefined;

    const measure = () => {
      const rect = inner.getBoundingClientRect();
      const probeRect = probe.getBoundingClientRect();
      setMetrics((current) => {
        const nextMetrics = {
          width: Math.max(0, Math.round(rect.width * 10) / 10),
          rowHeight: Math.max(1, Math.round(probeRect.height * 10) / 10),
          gap: Math.max(0, Math.round(probeRect.width * 10) / 10),
        };
        return Math.abs(current.width - nextMetrics.width) < 0.1 &&
          Math.abs(current.rowHeight - nextMetrics.rowHeight) < 0.1 &&
          Math.abs(current.gap - nextMetrics.gap) < 0.1
          ? current
          : nextMetrics;
      });
    };

    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(inner);
    observer?.observe(probe);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [rowHeight, gap]);

  const rows = useMemo(
    () => buildRows(photos, metrics.width, Math.max(1, metrics.rowHeight), metrics.gap),
    [photos, metrics],
  );
  const ready = metrics.width > 0 && rows.length > 0;
  const probeStyle = {
    width: cssLength(gap, 8),
    height: cssLength(rowHeight, 160),
  } as CSSProperties;

  if (!photos.length) {
    return (
      <section ref={rootRef} className={`jpr ${className}`.trim()}>
        <p className="jpr-empty">No photos are available.</p>
      </section>
    );
  }

  return (
    <section ref={rootRef} className={`jpr ${className}`.trim()} data-ready={ready ? "true" : "false"} aria-label={label}>
      <div ref={probeRef} className="jpr-probe" style={probeStyle} aria-hidden="true" />
      <div ref={innerRef} className="jpr-inner" style={{ rowGap: `${metrics.gap}px` }}>
        {rows.map((row, rowIndex) => (
          <div className="jpr-row" style={{ gap: `${metrics.gap}px` }} key={`row-${rowIndex}`}>
            {row.photos.map((photo, photoIndex) => {
              const width = row.height * photo.aspect;
              return (
                <figure
                  className="jpr-figure"
                  style={{ width: `${width}px`, height: `${row.height}px` }}
                  key={`${photo.src}-${rowIndex}-${photoIndex}`}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.sourceWidth ?? photo.width}
                    height={photo.sourceHeight ?? photo.height}
                    decoding="async"
                  />
                </figure>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
