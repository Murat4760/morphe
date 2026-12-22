"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";

import "./cake-inscription-preview.css";

export type CakeSize = {
  id: string;
  label: string;
  characters: number;
  price: string;
  serves: string;
};

type CakeInscriptionPreviewProps = {
  sizes: CakeSize[];
  selectedSize?: string;
  defaultSelectedSize?: string;
  onSelectedSizeChange?: (id: string) => void;
  message?: string;
  defaultMessage?: string;
  onMessageChange?: (message: string) => void;
  pickupHours?: string;
  allergens?: string;
  phone?: string;
  className?: string;
};

function textLength(value: string) {
  return Array.from(value).length;
}

const REFERENCE_FONT_SIZE = 17;
const ARC_EDGE_PADDING = 2;

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function inscriptionFontSize(value: string) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (!clean) return 15;
  const words = clean.split(" ");
  const longest = Math.max(...words.map((word) => textLength(word)), 0);
  const total = textLength(clean);
  const base = 17;
  const lineFit = 134 / (total * base * 0.54);
  const wordFit = 118 / (Math.max(1, longest) * base * 0.52);
  return base * Math.min(1, lineFit, wordFit);
}

export default function CakeInscriptionPreview({
  sizes,
  selectedSize,
  defaultSelectedSize,
  onSelectedSizeChange,
  message,
  defaultMessage = "",
  onMessageChange,
  pickupHours,
  allergens,
  phone,
  className = "",
}: CakeInscriptionPreviewProps) {
  const baseId = useId();
  const firstSize = sizes[0]?.id ?? "";
  const [innerSize, setInnerSize] = useState(defaultSelectedSize ?? firstSize);
  const [innerMessage, setInnerMessage] = useState(defaultMessage);
  const pathRef = useRef<SVGPathElement>(null);
  const measureRef = useRef<SVGTextElement>(null);
  const [measuredFontSize, setMeasuredFontSize] = useState<number | null>(null);
  const activeSizeId = selectedSize ?? innerSize;
  const activeMessage = message ?? innerMessage;
  const size = sizes.find((entry) => entry.id === activeSizeId) ?? sizes[0];

  const pathId = `${baseId}-inscription-arc`;
  const messageId = `${baseId}-message`;
  const countId = `${baseId}-count`;
  const errorId = `${baseId}-error`;

  const used = textLength(activeMessage);
  const limit = size?.characters ?? 0;
  const left = limit - used;
  const over = left < 0;
  const previewText = activeMessage.replace(/\s+/g, " ").trim() || "Your words";
  const fallbackFontSize = useMemo(() => inscriptionFontSize(previewText), [previewText]);
  const fontSize = measuredFontSize ?? fallbackFontSize;

  useIsomorphicLayoutEffect(() => {
    let active = true;
    const measure = () => {
      const path = pathRef.current;
      const measurement = measureRef.current;
      if (!path || !measurement) return;
      const arc = Math.max(1, path.getTotalLength() - ARC_EDGE_PADDING * 2);
      const width = measurement.getComputedTextLength();
      if (!width) return;
      const next = Math.min(REFERENCE_FONT_SIZE, (REFERENCE_FONT_SIZE * arc) / width);
      setMeasuredFontSize((current) => (current !== null && Math.abs(current - next) < 0.05 ? current : next));
    };

    measure();
    const fonts = document.fonts;
    fonts?.ready.then(() => {
      if (active) measure();
    });
    fonts?.addEventListener?.("loadingdone", measure);
    return () => {
      active = false;
      fonts?.removeEventListener?.("loadingdone", measure);
    };
  }, [previewText]);
  const dots = useMemo(
    () =>
      Array.from({ length: 18 }, (_, index) => {
        const angle = (index / 18) * Math.PI * 2 - Math.PI / 2;
        return {
          x: 100 + Math.cos(angle) * 78,
          y: 100 + Math.sin(angle) * 78,
        };
      }),
    [],
  );

  if (!size) return null;

  const chooseSize = (id: string) => {
    if (selectedSize === undefined) setInnerSize(id);
    onSelectedSizeChange?.(id);
  };
  const writeMessage = (next: string) => {
    if (message === undefined) setInnerMessage(next);
    onMessageChange?.(next);
  };

  const countText = over
    ? `${Math.abs(left)} character${Math.abs(left) === 1 ? "" : "s"} over the ${size.label} limit`
    : left === 0
      ? "No characters left"
      : `${left} character${left === 1 ? "" : "s"} left`;

  return (
    <section className={`cake-inscription ${className}`.trim()} aria-label="Cake inscription preview">
      <div className="cake-inscription__main">
        <div className="cake-inscription__preview">
          <svg
            className="cake-inscription__cake"
            viewBox="0 0 200 200"
            role="img"
            aria-label={`Round cake preview reading ${previewText}`}
          >
            <circle className="cake-inscription__edge" cx="100" cy="100" r="94" />
            <circle className="cake-inscription__top" cx="100" cy="100" r="84" />
            <circle className="cake-inscription__inner" cx="100" cy="100" r="65" />
            {dots.map((dot, index) => (
              <circle className="cake-inscription__piping" cx={dot.x} cy={dot.y} r="3.2" key={`piping-${index}`} />
            ))}
            <path ref={pathRef} id={pathId} d="M 32 105 Q 100 48 168 105" fill="none" />
            <text
              ref={measureRef}
              className="cake-inscription__text"
              fontSize={REFERENCE_FONT_SIZE}
              visibility="hidden"
              aria-hidden="true"
            >
              {previewText}
            </text>
            <g className="cake-inscription__copy" key={previewText}>
              <text className="cake-inscription__text" fontSize={fontSize} textAnchor="middle">
                <textPath href={`#${pathId}`} startOffset="50%">
                  {previewText}
                </textPath>
              </text>
            </g>
            <path className="cake-inscription__flourish" d="M 58 132 Q 100 151 142 132" />
          </svg>
          <p className="cake-inscription__plain">Reads: “{previewText}”</p>
        </div>

        <div className="cake-inscription__controls">
          <fieldset className="cake-inscription__sizes">
            <legend>Cake size</legend>
            <div className="cake-inscription__size-grid">
              {sizes.map((entry) => (
                <label className="cake-inscription__size-option" key={entry.id}>
                  <input
                    type="radio"
                    name={`${baseId}-size`}
                    value={entry.id}
                    checked={entry.id === size.id}
                    onChange={() => chooseSize(entry.id)}
                  />
                  <span className="cake-inscription__size-box">
                    <span className="cake-inscription__size-name">{entry.label}</span>
                    <span className="cake-inscription__size-price">{entry.price}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="cake-inscription__field-wrap">
            <label className="cake-inscription__label" htmlFor={messageId}>
              Cake message
            </label>
            <input
              id={messageId}
              className="cake-inscription__field"
              type="text"
              name="cake-message"
              autoComplete="off"
              maxLength={size.characters}
              value={activeMessage}
              placeholder="Happy birthday…"
              aria-invalid={over}
              aria-describedby={over ? `${countId} ${errorId}` : countId}
              onChange={(event) => writeMessage(event.target.value)}
            />
            <div className="cake-inscription__meta">
              <p id={countId} className={over ? "cake-inscription__count is-over" : "cake-inscription__count"}>
                {countText}
              </p>
              {over && (
                <p id={errorId} className="cake-inscription__error" role="alert">
                  Choose a larger cake or shorten the message.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="cake-inscription__facts">
        <span>{size.serves}</span>
        {pickupHours && <span>{pickupHours}</span>}
        {allergens && <span>{allergens}</span>}
        {phone && <span>{phone}</span>}
      </div>
    </section>
  );
}
