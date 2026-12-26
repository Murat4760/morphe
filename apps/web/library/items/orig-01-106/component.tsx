"use client";

import { useState } from "react";
import "./photo-viewpoints.css";

export type PhotoViewpoint = {
  id: string;
  label: string;
  note: string;
  x: number;
  y: number;
  angle: number;
  photo: {
    src: string;
    alt: string;
  };
};

export type PhotoViewpointsProps = {
  viewpoints?: PhotoViewpoint[];
  title?: string;
  activeId?: string | null;
  defaultActiveId?: string | null;
  onActiveChange?: (id: string | null) => void;
  className?: string;
};

const fallbackViewpoints: PhotoViewpoint[] = [
  {
    id: "dining",
    label: "Dining room",
    note: "from the door",
    x: 88,
    y: 9.6,
    angle: -176,
    photo: {
      src: "/library/samples/06.webp",
      alt: "Dining room at night",
    },
  },
  {
    id: "oven",
    label: "Wood oven",
    note: "toward the tables",
    x: 62,
    y: 4.8,
    angle: 177,
    photo: {
      src: "/library/samples/07.webp",
      alt: "Pizza in a wood-fired oven",
    },
  },
  {
    id: "table",
    label: "Table",
    note: "toward the pass",
    x: 6,
    y: 9.6,
    angle: -5,
    photo: {
      src: "/library/samples/01.webp",
      alt: "A table of mezze, bread and stew",
    },
  },
];

export default function PhotoViewpoints({
  viewpoints = fallbackViewpoints,
  title = "Photo viewpoints",
  activeId,
  defaultActiveId,
  onActiveChange,
  className = "",
}: PhotoViewpointsProps) {
  const firstId = viewpoints[0]?.id ?? null;
  const [innerActiveId, setInnerActiveId] = useState<string | null>(defaultActiveId ?? firstId);
  const controlled = activeId !== undefined;
  const currentId = controlled ? activeId : innerActiveId;
  const current = viewpoints.find((viewpoint) => viewpoint.id === currentId) ?? viewpoints[0] ?? null;

  const choose = (id: string) => {
    if (!controlled) setInnerActiveId(id);
    onActiveChange?.(id);
  };

  if (!current) return null;

  return (
    <section className={`pwv ${className}`.trim()} aria-label={title}>
      <div className="pwv-safe">
        <div className="pwv-card">
          <header className="pwv-head">
            <h2>{title}</h2>
            <p>{viewpoints.length} views</p>
          </header>

          <figure className="pwv-photo" aria-live="polite">
            <span className="pwv-photo-stack" aria-hidden={false}>
              {viewpoints.map((viewpoint) => {
                const active = viewpoint.id === current.id;
                return (
                  <img
                    alt={active ? viewpoint.photo.alt : ""}
                    aria-hidden={active ? undefined : true}
                    data-active={active ? "true" : "false"}
                    decoding="async"
                    draggable={false}
                    height={900}
                    key={viewpoint.id}
                    src={viewpoint.photo.src}
                    width={1200}
                  />
                );
              })}
            </span>
            <figcaption>
              <strong>{current.label}</strong>
              <span>{current.note}</span>
            </figcaption>
          </figure>

          <div className="pwv-plan" aria-label="Room plan">
            <svg aria-hidden="true" className="pwv-plan-art" viewBox="0 0 100 14" preserveAspectRatio="none" focusable="false">
              <rect className="pwv-wall" x="2" y="1.5" width="96" height="11" rx="1" />
              <rect className="pwv-table" x="10" y="3" width="15" height="3" rx="0.7" />
              <rect className="pwv-table" x="34" y="3.5" width="15" height="3" rx="0.7" />
              <rect className="pwv-table" x="20" y="8.5" width="15" height="3" rx="0.7" />
              <rect className="pwv-oven" x="70" y="2.5" width="11" height="3" rx="0.7" />
              <path className="pwv-door" d="M80 12.5v-4" />
              <text x="11" y="5.3">tables</text>
              <text className="pwv-oven-label" x="72" y="4.7">oven</text>
              <text x="72" y="11.5">door</text>
              {viewpoints.map((viewpoint) => (
                <g
                  className="pwv-cone"
                  data-active={viewpoint.id === current.id ? "true" : "false"}
                  key={viewpoint.id}
                  transform={`translate(${viewpoint.x} ${viewpoint.y})`}
                >
                  <g className="pwv-cone-rotor" style={{ transform: `rotate(${viewpoint.angle}deg)` }}>
                    <path d="M0 0 L7 -2.8 L7 2.8 Z" />
                  </g>
                </g>
              ))}
            </svg>
            {viewpoints.map((viewpoint, index) => {
              const active = viewpoint.id === current.id;
              return (
                <button
                  aria-label={`Viewpoint ${index + 1}, ${viewpoint.label}`}
                  aria-pressed={active}
                  className="pwv-mark"
                  data-active={active ? "true" : "false"}
                  key={viewpoint.id}
                  onClick={() => choose(viewpoint.id)}
                  style={{ left: `${viewpoint.x}%`, top: `${(viewpoint.y / 14) * 100}%` }}
                  type="button"
                >
                  {index + 1}
                </button>
              );
            })}
          </div>

          <div className="pwv-list" role="group" aria-label="Choose a viewpoint">
            {viewpoints.map((viewpoint, index) => {
              const active = viewpoint.id === current.id;
              return (
                <button aria-pressed={active} data-active={active ? "true" : "false"} key={viewpoint.id} onClick={() => choose(viewpoint.id)} type="button">
                  <span>{index + 1}</span>
                  {viewpoint.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
