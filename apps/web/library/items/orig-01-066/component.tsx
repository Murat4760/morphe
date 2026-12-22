"use client";

import { useMemo, useState } from "react";

import "./safe-zone-crop-guides.css";

export type CropRatio = "9:16" | "4:5" | "1:1";

export type SafeZoneImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

type SafeZoneCropGuidesProps = {
  image: SafeZoneImage;
  crop?: CropRatio;
  defaultCrop?: CropRatio;
  onCropChange?: (crop: CropRatio) => void;
  titleSafe?: boolean;
  defaultTitleSafe?: boolean;
  onTitleSafeChange?: (shown: boolean) => void;
  actionSafe?: boolean;
  defaultActionSafe?: boolean;
  onActionSafeChange?: (shown: boolean) => void;
  className?: string;
};

type Geometry = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const FRAME_WIDTH = 100;
const FRAME_HEIGHT = 56.25;

const crops: Array<{ id: CropRatio; label: string; ratio: number }> = [
  { id: "9:16", label: "9:16", ratio: 9 / 16 },
  { id: "4:5", label: "4:5", ratio: 4 / 5 },
  { id: "1:1", label: "1:1", ratio: 1 },
];

function geometryFor(ratio: number): Geometry {
  let width = FRAME_WIDTH;
  let height = width / ratio;
  if (height > FRAME_HEIGHT) {
    height = FRAME_HEIGHT;
    width = height * ratio;
  }
  return {
    x: (FRAME_WIDTH - width) / 2,
    y: (FRAME_HEIGHT - height) / 2,
    width,
    height,
  };
}

function inset(geometry: Geometry, fraction: number): Geometry {
  const x = geometry.width * fraction;
  const y = geometry.height * fraction;
  return {
    x: geometry.x + x,
    y: geometry.y + y,
    width: geometry.width - x * 2,
    height: geometry.height - y * 2,
  };
}

export default function SafeZoneCropGuides({
  image,
  crop,
  defaultCrop = "9:16",
  onCropChange,
  titleSafe,
  defaultTitleSafe = true,
  onTitleSafeChange,
  actionSafe,
  defaultActionSafe = true,
  onActionSafeChange,
  className = "",
}: SafeZoneCropGuidesProps) {
  const [innerCrop, setInnerCrop] = useState<CropRatio>(defaultCrop);
  const [innerTitleSafe, setInnerTitleSafe] = useState(defaultTitleSafe);
  const [innerActionSafe, setInnerActionSafe] = useState(defaultActionSafe);
  const activeCrop = crop ?? innerCrop;
  const showTitleSafe = titleSafe ?? innerTitleSafe;
  const showActionSafe = actionSafe ?? innerActionSafe;

  const activeRatio = crops.find((entry) => entry.id === activeCrop)?.ratio ?? crops[0].ratio;
  const geometry = useMemo(() => geometryFor(activeRatio), [activeRatio]);
  const action = useMemo(() => inset(geometry, 0.05), [geometry]);
  const title = useMemo(() => inset(geometry, 0.1), [geometry]);
  const captionHeight = geometry.height * 0.2;
  const captionY = geometry.y + geometry.height - captionHeight;

  const selectCrop = (next: CropRatio) => {
    if (crop === undefined) setInnerCrop(next);
    onCropChange?.(next);
  };
  const toggleTitleSafe = () => {
    const next = !showTitleSafe;
    if (titleSafe === undefined) setInnerTitleSafe(next);
    onTitleSafeChange?.(next);
  };
  const toggleActionSafe = () => {
    const next = !showActionSafe;
    if (actionSafe === undefined) setInnerActionSafe(next);
    onActionSafeChange?.(next);
  };

  const shadeRects = [
    { x: 0, y: 0, width: geometry.x, height: FRAME_HEIGHT },
    { x: geometry.x + geometry.width, y: 0, width: FRAME_WIDTH - geometry.x - geometry.width, height: FRAME_HEIGHT },
    { x: geometry.x, y: 0, width: geometry.width, height: geometry.y },
    {
      x: geometry.x,
      y: geometry.y + geometry.height,
      width: geometry.width,
      height: FRAME_HEIGHT - geometry.y - geometry.height,
    },
  ].filter((rect) => rect.width > 0.01 && rect.height > 0.01);

  const guideLabel = `${activeCrop} crop guide${showActionSafe ? ", action-safe shown" : ""}${showTitleSafe ? ", title-safe shown" : ""}; caption band shaded`;

  return (
    <section className={`safe-zone-crop-guides ${className}`.trim()} aria-label="Safe-zone crop guides">
      <div className="safe-zone-crop-guides__toolbar">
        <div className="safe-zone-crop-guides__group" aria-label="Crop ratio">
          {crops.map((entry) => (
            <button
              type="button"
              className="safe-zone-crop-guides__button"
              data-selected={entry.id === activeCrop ? "true" : "false"}
              aria-pressed={entry.id === activeCrop}
              key={entry.id}
              onClick={() => selectCrop(entry.id)}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <div className="safe-zone-crop-guides__group" aria-label="Safe margins">
          <button
            type="button"
            className="safe-zone-crop-guides__button"
            data-selected={showTitleSafe ? "true" : "false"}
            aria-pressed={showTitleSafe}
            onClick={toggleTitleSafe}
          >
            Title
          </button>
          <button
            type="button"
            className="safe-zone-crop-guides__button"
            data-selected={showActionSafe ? "true" : "false"}
            aria-pressed={showActionSafe}
            onClick={toggleActionSafe}
          >
            Action
          </button>
        </div>
      </div>

      <figure className="safe-zone-crop-guides__stage">
        <img
          className="safe-zone-crop-guides__image"
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
        />
        <svg
          className="safe-zone-crop-guides__overlay"
          viewBox={`0 0 ${FRAME_WIDTH} ${FRAME_HEIGHT}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={guideLabel}
        >
          {shadeRects.map((rect, index) => (
            <rect
              key={`shade-${index}`}
              x={rect.x}
              y={rect.y}
              width={rect.width}
              height={rect.height}
              className="safe-zone-crop-guides__shade"
            />
          ))}
          <rect
            x={geometry.x}
            y={geometry.y}
            width={geometry.width}
            height={geometry.height}
            className="safe-zone-crop-guides__crop"
          />
          {showActionSafe && (
            <rect
              x={action.x}
              y={action.y}
              width={action.width}
              height={action.height}
              className="safe-zone-crop-guides__safe safe-zone-crop-guides__safe--action"
            />
          )}
          {showTitleSafe && (
            <rect
              x={title.x}
              y={title.y}
              width={title.width}
              height={title.height}
              className="safe-zone-crop-guides__safe safe-zone-crop-guides__safe--title"
            />
          )}
          <rect
            x={geometry.x}
            y={captionY}
            width={geometry.width}
            height={captionHeight}
            className="safe-zone-crop-guides__caption-band"
          />
          <line
            x1={geometry.x}
            y1={captionY}
            x2={geometry.x + geometry.width}
            y2={captionY}
            className="safe-zone-crop-guides__caption-line"
          />
          <text x={geometry.x + 1.3} y={geometry.y + 4.6} className="safe-zone-crop-guides__label">
            {activeCrop} crop
          </text>
          {showActionSafe && (
            <text x={action.x + action.width - 1.2} y={action.y + 4.3} textAnchor="end" className="safe-zone-crop-guides__label">
              Action
            </text>
          )}
          {showTitleSafe && (
            <text x={title.x + title.width - 1.2} y={title.y + 9.2} textAnchor="end" className="safe-zone-crop-guides__label">
              Title
            </text>
          )}
          <text
            x={geometry.x + geometry.width / 2}
            y={captionY + captionHeight / 2 + 1.5}
            textAnchor="middle"
            className="safe-zone-crop-guides__label safe-zone-crop-guides__label--caption"
          >
            Caption
          </text>
        </svg>
      </figure>
    </section>
  );
}
