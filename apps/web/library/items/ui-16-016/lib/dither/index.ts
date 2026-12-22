/**
 * dither-core: the shared engine behind every dithercn component.
 * Import from `@/lib/dither`.
 */

export { isInked } from "./matrices";
export type { DitherMatrix } from "./matrices";

export type { DitherColor, Rgba } from "./tokens";

export { bloomStyle } from "./style";
export type { Bloom } from "./style";

export { useDitherColors } from "./color";

export { useFrameLoop } from "./motion";
