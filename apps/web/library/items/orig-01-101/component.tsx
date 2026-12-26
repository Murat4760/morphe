"use client";

import type { CSSProperties } from "react";

import "./headline-inline-photos.css";

export type InlinePhotoPart = {
  type: "photo";
  src: string;
  width: number;
  height: number;
  widthEm?: number;
  dropAtCompact?: boolean;
};

export type HeadlinePart = string | InlinePhotoPart;

export type HeadlineInlinePhotosProps = {
  parts: HeadlinePart[];
  label?: string;
  className?: string;
  style?: CSSProperties;
};

function photoKey(part: InlinePhotoPart, index: number) {
  return `${part.src}-${index}`;
}

export default function HeadlineInlinePhotos({
  parts,
  label,
  className = "",
  style,
}: HeadlineInlinePhotosProps) {
  let photoIndex = 0;

  return (
    <div className={`hip ${className}`.trim()} style={style}>
      <h2 className="hip-headline" aria-label={label}>
        {parts.map((part, index) => {
          const key = typeof part === "string" ? `word-${index}` : photoKey(part, index);
          const trailing = index < parts.length - 1 ? " " : null;
          if (typeof part === "string") {
            const wordIndex = index - photoIndex;
            return (
              <span key={key}>
                <span
                  className="hip-word"
                  style={{ "--hip-delay": `${70 + wordIndex * 28}ms` } as CSSProperties}
                >
                  {part}
                </span>
                {trailing}
              </span>
            );
          }

          photoIndex += 1;
          return (
            <span key={key}>
              <span
                className="hip-photo"
                data-drop-compact={part.dropAtCompact ? "true" : "false"}
                style={{
                  "--hip-delay": `${120 + photoIndex * 115}ms`,
                  "--hip-photo-width": `${part.widthEm ?? 1.72}em`,
                } as CSSProperties}
              >
                <img
                  src={part.src}
                  width={part.width}
                  height={part.height}
                  alt=""
                  decoding="async"
                  draggable="false"
                />
              </span>
              {trailing}
            </span>
          );
        })}
      </h2>
    </div>
  );
}
