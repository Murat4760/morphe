"use client";

import { useId, useState, type CSSProperties } from "react";

import "./sticker-peel.css";
import "./sticker-peel-theme.css";

export type StickerPeelProps = {
  code?: string;
  codeLabel?: string;
  offer?: string;
  offerSuffix?: string;
  prompt?: string;
  size?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  style?: CSSProperties;
};

export function StickerPeel({
  code = "KOPITENOM",
  codeLabel = "Your code",
  offer = "12%",
  offerSuffix = "off",
  prompt = "peel me",
  size = "128px",
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  style,
}: StickerPeelProps) {
  const codeId = useId();
  const controlled = open !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const isOpen = controlled ? open : innerOpen;

  const setOpen = (next: boolean) => {
    if (!controlled) setInnerOpen(next);
    onOpenChange?.(next);
  };

  const peelStyle = {
    "--sp-size": size,
    "--dur-base": "600ms",
    "--ease-out": "cubic-bezier(.2, .7, .2, 1)",
    ...style,
  } as CSSProperties;

  return (
    <div
      className={["sp spd-sticker", isOpen ? "is-open" : "", className].filter(Boolean).join(" ")}
      style={peelStyle}
    >
      <p className="sp-under spd-under" id={codeId}>
        <span className="spd-code"><span>{codeLabel}</span><strong>{code}</strong></span>
      </p>
      <button
        className="sp-sticker"
        type="button"
        aria-expanded={isOpen}
        aria-controls={codeId}
        onClick={() => setOpen(!isOpen)}
      >
        <span className="sp-face spd-face"><b>{offer}</b> {offerSuffix}<small>{prompt}</small></span>
        <span className="sp-flap" aria-hidden="true"><span className="sp-back"></span></span>
      </button>
    </div>
  );
}

export default StickerPeel;
