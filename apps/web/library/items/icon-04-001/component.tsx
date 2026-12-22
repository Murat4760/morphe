"use client";

import { forwardRef, useContext, type ReactNode, type SVGProps } from "react";
import { SketchIconContext, renderSketchIcon } from "./matita/base.js";
import { drawIcon } from "./matita/engine.js";
import { icons } from "./matita/all.js";
import { ALIASES } from "./matita/aliases.js";

export interface SketchIconProps extends Omit<SVGProps<SVGSVGElement>, "name" | "color" | "strokeWidth" | "children"> {
  name: string;
  seed?: number;
  wobble?: number;
  size?: number | string;
  color?: string;
  strokeWidth?: number;
  weight?: number;
  pencil?: boolean;
  rough?: number;
  title?: string;
  mirror?: boolean;
  children?: ReactNode;
}

const redraws = new Map<string, unknown>();
const redraw = (name: string, seed: number, wobble: number) => {
  const key = name + "|" + seed + "|" + wobble;
  if (!redraws.has(key)) redraws.set(key, drawIcon(name, { seed, wobble }));
  return redraws.get(key);
};

const iconMap = icons as Record<string, unknown>;
const own = (object: object, name: string) => Object.prototype.hasOwnProperty.call(object, name);
const has = (name: string) => own(iconMap, name) || own(ALIASES, name);
/* an alternate name draws the glyph it points at */
const glyph = (name: string) => own(ALIASES, name) ? ALIASES[name as keyof typeof ALIASES] : name;

/** Icon by name, or by an alternate name. `seed` redraws the glyph in a different hand; `wobble` (0 to 1) is how much
    hand there is: 1 is the default drawing, 0 is the exact shapes. */
export const SketchIcon = Object.assign(
  forwardRef<SVGSVGElement, SketchIconProps>(({ name, seed, wobble, ...props }, ref) => {
    const ctx = useContext(SketchIconContext);
    if (!has(name)) {
      if (typeof console !== "undefined") console.warn(`sketch-icons: unknown icon "${name}"`);
      return null;
    }
    const glyphName = glyph(name);
    const w = wobble === undefined ? 1 : Math.min(1, Math.max(0, +wobble || 0));
    return renderSketchIcon(seed || w !== 1 ? redraw(glyphName, seed || 0, w) : iconMap[glyphName], props, ref, ctx);
  }),
  { displayName: "SketchIcon", names: Object.keys(iconMap), has },
);

export { SketchIconProvider, createSketchIcon } from "./matita/base.js";
export { drawIcon } from "./matita/engine.js";
