"use client";

import { useEffect, useId, useRef, useState } from "react";

import "./frame-palette-swatches.css";

type Rgb = [number, number, number];

type PaletteSwatch = {
  hex: string;
  share: number;
  whiteContrast: number;
  darkContrast: number;
  contrastLabel: string;
};

type FramePaletteSwatchesProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  frameLabel?: string;
  title?: string;
  count?: number;
  className?: string;
};

const INK_RGB: Rgb = [20, 24, 26];
const WHITE_RGB: Rgb = [255, 255, 255];

function linearChannel(value: number) {
  const channel = value / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function luminance([red, green, blue]: Rgb) {
  return 0.2126 * linearChannel(red) + 0.7152 * linearChannel(green) + 0.0722 * linearChannel(blue);
}

function contrastRatio(first: Rgb, second: Rgb) {
  const a = luminance(first);
  const b = luminance(second);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

function toHex([red, green, blue]: Rgb) {
  return `#${[red, green, blue].map((value) => value.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function averageBox(points: Rgb[]) {
  const total = points.reduce(
    (sum, point) => {
      sum[0] += point[0];
      sum[1] += point[1];
      sum[2] += point[2];
      return sum;
    },
    [0, 0, 0],
  );
  return [
    Math.round(total[0] / points.length),
    Math.round(total[1] / points.length),
    Math.round(total[2] / points.length),
  ] as Rgb;
}

function splitPalette(points: Rgb[], count: number) {
  const boxes: Rgb[][] = [points];

  while (boxes.length < count) {
    let splitAt = -1;
    let splitScore = 0;

    boxes.forEach((box, index) => {
      if (box.length < 2) return;
      const low: Rgb = [255, 255, 255];
      const high: Rgb = [0, 0, 0];
      for (const point of box) {
        for (let channel = 0; channel < 3; channel += 1) {
          low[channel] = Math.min(low[channel], point[channel]);
          high[channel] = Math.max(high[channel], point[channel]);
        }
      }
      const widest = Math.max(high[0] - low[0], high[1] - low[1], high[2] - low[2]);
      const score = widest * box.length;
      if (score > splitScore) {
        splitScore = score;
        splitAt = index;
      }
    });

    if (splitAt === -1) break;
    const [box] = boxes.splice(splitAt, 1);
    const low: Rgb = [255, 255, 255];
    const high: Rgb = [0, 0, 0];
    for (const point of box) {
      for (let channel = 0; channel < 3; channel += 1) {
        low[channel] = Math.min(low[channel], point[channel]);
        high[channel] = Math.max(high[channel], point[channel]);
      }
    }
    const ranges = [high[0] - low[0], high[1] - low[1], high[2] - low[2]];
    const channel = ranges.indexOf(Math.max(...ranges));
    box.sort((first, second) => first[channel] - second[channel]);
    const middle = Math.max(1, Math.floor(box.length / 2));
    const firstHalf = box.slice(0, middle);
    const secondHalf = box.slice(middle);
    if (!firstHalf.length || !secondHalf.length) {
      boxes.push(box);
      break;
    }
    boxes.push(firstHalf, secondHalf);
  }

  return boxes
    .filter((box) => box.length)
    .map((box) => ({ colour: averageBox(box), share: box.length / points.length }))
    .sort((first, second) => second.share - first.share)
    .slice(0, count);
}

function ratioText(value: number) {
  return value >= 10 ? Math.round(value).toString() : value.toFixed(1);
}

function decorateSwatch(colour: Rgb, share: number): PaletteSwatch {
  const whiteContrast = contrastRatio(colour, WHITE_RGB);
  const darkContrast = contrastRatio(colour, INK_RGB);
  let contrastLabel = "No AA text";
  if (darkContrast >= 4.5 && darkContrast >= whiteContrast) {
    contrastLabel = `Dark ${ratioText(darkContrast)} AA`;
  } else if (whiteContrast >= 4.5) {
    contrastLabel = `White ${ratioText(whiteContrast)} AA`;
  }
  return {
    hex: toHex(colour),
    share,
    whiteContrast,
    darkContrast,
    contrastLabel,
  };
}

function extractPalette(data: Uint8ClampedArray, count: number): PaletteSwatch[] {
  const points: Rgb[] = [];
  for (let index = 0; index + 3 < data.length; index += 4) {
    if (data[index + 3] < 160) continue;
    points.push([data[index], data[index + 1], data[index + 2]]);
  }
  if (!points.length) return [];
  return splitPalette(points, count).map(({ colour, share }) => decorateSwatch(colour, share));
}

export default function FramePaletteSwatches({
  src,
  alt,
  width,
  height,
  frameLabel = "Local frame",
  title = "Frame palette",
  count = 5,
  className = "",
}: FramePaletteSwatchesProps) {
  const headingId = useId();
  const [palette, setPalette] = useState<PaletteSwatch[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.decoding = "async";

    async function readFrame() {
      setStatus("loading");
      setPalette([]);
      try {
        image.src = src;
        await image.decode();
        if (!image.naturalWidth || !image.naturalHeight) throw new Error("The frame has no pixels.");

        const sampleWidth = 96;
        const sampleHeight = Math.max(1, Math.round((sampleWidth * image.naturalHeight) / image.naturalWidth));
        const canvas = document.createElement("canvas");
        canvas.width = sampleWidth;
        canvas.height = sampleHeight;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) throw new Error("Canvas is unavailable.");
        context.drawImage(image, 0, 0, sampleWidth, sampleHeight);
        const pixels = context.getImageData(0, 0, sampleWidth, sampleHeight).data;
        const colours = extractPalette(pixels, Math.max(1, count));
        if (!colours.length) throw new Error("No usable colours were found.");
        if (!cancelled) {
          setPalette(colours);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    readFrame();
    return () => {
      cancelled = true;
    };
  }, [src, count]);

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    [],
  );

  const copyHex = async (hex: string) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setNotice(`Copied ${hex}`);
    } catch {
      setCopiedHex(null);
      setNotice(`Clipboard unavailable for ${hex}`);
    }
    noticeTimer.current = setTimeout(() => {
      setCopiedHex(null);
      setNotice("");
    }, 1800);
  };

  return (
    <section className={`frame-palette ${className}`.trim()} aria-labelledby={headingId} data-state={status}>
      <div className="frame-palette__header">
        <div>
          <p className="frame-palette__eyebrow">Video frame</p>
          <h2 id={headingId}>{title}</h2>
        </div>
        <span className="frame-palette__count">{status === "ready" ? `${palette.length} colours` : status === "loading" ? "Reading…" : "Unavailable"}</span>
      </div>

      <div className="frame-palette__body">
        <figure className="frame-palette__frame">
          <img src={src} alt={alt} width={width} height={height} />
          <figcaption>{frameLabel}</figcaption>
        </figure>

        <div className="frame-palette__swatches" aria-label="Extracted colours">
          {status === "error" && (
            <div className="frame-palette__empty">
              <strong>Palette unavailable</strong>
              <span>The frame could not be read on this device.</span>
            </div>
          )}
          {status !== "error" &&
            palette.map((swatch) => (
              <button
                type="button"
                key={swatch.hex}
                className="frame-palette__swatch"
                aria-label={`Copy ${swatch.hex}. ${swatch.contrastLabel}.`}
                onClick={() => copyHex(swatch.hex)}
              >
                <span aria-hidden="true" className="frame-palette__colour" style={{ backgroundColor: swatch.hex }} />
                <span className="frame-palette__facts">
                  <span className="frame-palette__hex">{swatch.hex}</span>
                  <span className="frame-palette__contrast">{swatch.contrastLabel}</span>
                </span>
                <span className="frame-palette__copy" aria-hidden="true">
                  {copiedHex === swatch.hex ? "Copied" : "Copy"}
                </span>
              </button>
            ))}
          {status === "loading" &&
            Array.from({ length: Math.max(1, count) }, (_, index) => (
              <div className="frame-palette__swatch frame-palette__swatch--loading" key={`loading-${index}`}>
                <span className="frame-palette__colour" />
                <span className="frame-palette__facts">
                  <span className="frame-palette__hex">Reading</span>
                  <span className="frame-palette__contrast">Canvas palette</span>
                </span>
                <span className="frame-palette__copy">Wait</span>
              </div>
            ))}
        </div>
      </div>
      <span className="frame-palette__sr" role="status" aria-live="polite">
        {notice}
      </span>
    </section>
  );
}
