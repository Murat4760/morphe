"use client";

import { useState } from "react";
import "./plate-hotspots.css";

export type PlateHotspot = {
  id: string;
  label: string;
  note: string;
  x: number;
  y: number;
};

export type PlateHotspotsProps = {
  imageSrc: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  title?: string;
  hotspots: PlateHotspot[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
};

export default function PlateHotspots({
  imageSrc,
  imageAlt,
  imageWidth,
  imageHeight,
  title = "What is on the plate",
  hotspots,
  activeId,
  defaultActiveId,
  onActiveChange,
}: PlateHotspotsProps) {
  const [internalActive, setInternalActive] = useState(defaultActiveId ?? hotspots[0]?.id ?? "");
  const selectedId = activeId ?? internalActive;
  const selected = hotspots.find((hotspot) => hotspot.id === selectedId) ?? hotspots[0];

  const activate = (id: string) => {
    if (activeId === undefined) setInternalActive(id);
    onActiveChange?.(id);
  };

  if (!hotspots.length || !selected) {
    return (
      <section className="ph" aria-label={title}>
        <div className="ph-card ph-empty">No plate notes yet.</div>
      </section>
    );
  }

  return (
    <section className="ph" aria-label={title}>
      <div className="ph-card">
        <div className="ph-head">
          <h2 className="ph-title">{title}</h2>
          <span className="ph-count">{hotspots.length} parts</span>
        </div>

        <figure className="ph-photo">
          <img src={imageSrc} alt={imageAlt} width={imageWidth} height={imageHeight} draggable={false} />
          {hotspots.map((hotspot, index) => {
            const active = hotspot.id === selected.id;
            return (
              <button
                className="ph-dot"
                data-active={active}
                key={hotspot.id}
                type="button"
                style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                aria-label={`${index + 1}. ${hotspot.label}: ${hotspot.note}`}
                aria-pressed={active}
                onClick={() => activate(hotspot.id)}
                onFocus={() => activate(hotspot.id)}
                onMouseEnter={() => activate(hotspot.id)}
              >
                {index + 1}
              </button>
            );
          })}
          <div
            className="ph-tip"
            data-xside={selected.x > 54 ? "left" : "right"}
            data-yside={selected.y > 48 ? "up" : "down"}
            key={selected.id}
            style={{ left: `${selected.x}%`, top: `${selected.y}%` }}
            aria-hidden="true"
          >
            <strong>{selected.label}</strong>
            <span>{selected.note}</span>
          </div>
        </figure>

        <ol className="ph-list">
          {hotspots.map((hotspot) => (
            <li data-active={hotspot.id === selected.id} key={hotspot.id}>
              <span>{hotspot.label}</span>
              <small>{hotspot.note}</small>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
