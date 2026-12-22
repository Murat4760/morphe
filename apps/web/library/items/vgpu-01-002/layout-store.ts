// A tiny external store shared by the React cards (through useSyncExternalStore)
// and the renderer. It holds only discrete layout state: order and the spring
// settings. Per-frame data never goes through it. Card components register a
// handle here so the renderer can read their DOM rects and motion values once
// per frame. The module imports nothing DOM-bound.

import { CARDS } from './cards';

export type Layer = 'grid' | 'panel';

export interface RectLike {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface MeasurableElement {
  getBoundingClientRect(): RectLike;
}

export interface ValueLike {
  get(): number;
}

/** The part of a mounted card the renderer reads each frame. */
export interface CardHandle {
  readonly id: string;
  readonly layer: Layer;
  readonly element: MeasurableElement | null;
  /** Drag or layout offset (px): the card's distance from its layout slot. */
  readonly x: ValueLike;
  readonly y: ValueLike;
  readonly scale: ValueLike;
  /** Degrees. */
  readonly rotate: ValueLike;
  /** False once AnimatePresence starts the card's exit. */
  readonly present: boolean;
  readonly hovered: boolean;
  setElement(element: MeasurableElement | null): void;
  setHovered(hovered: boolean): void;
  setControlled(controlled: boolean): void;
}

export interface LayoutState {
  readonly order: readonly string[];
  readonly stiffness: number;
  readonly damping: number;
}

export interface LayoutStore {
  getState(): LayoutState;
  subscribe(listener: () => void): () => void;
  visible(state?: LayoutState): string[];
  /** Moves a card to `index`; returns whether the order changed. */
  move(id: string, index: number): boolean;
  register(handle: CardHandle): () => void;
  handles(): IterableIterator<CardHandle>;
}

export const DEFAULT_SPRING = { stiffness: 170, damping: 21 } as const;

export function createLayoutStore(): LayoutStore {
  const listeners = new Set<() => void>();
  const registry = new Map<string, CardHandle>();
  let state: LayoutState = {
    order: CARDS.map((card) => card.id),
    ...DEFAULT_SPRING,
  };

  const update = (patch: Partial<LayoutState>) => {
    state = { ...state, ...patch };
    for (const listener of [...listeners]) listener();
  };

  const visible = (current: LayoutState = state) => [...current.order];

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    visible,
    move(id, index) {
      const shown = visible();
      const from = shown.indexOf(id);
      const to = Math.max(0, Math.min(shown.length - 1, Math.round(index)));
      if (from < 0 || from === to) return false;
      const next = [...shown];
      next.splice(from, 1);
      next.splice(to, 0, id);
      update({ order: next });
      return true;
    },
    register(handle) {
      registry.set(handle.id, handle);
      return () => {
        if (registry.get(handle.id) === handle) registry.delete(handle.id);
      };
    },
    handles: () => registry.values(),
  };
}

export interface GridLayout {
  readonly columns: number;
  readonly rows: number;
  readonly cardWidth: number;
  readonly cardHeight: number;
  readonly gap: number;
  readonly width: number;
  readonly height: number;
}

/**
 * Sizes the menu card grid for the space it is given. Four cards use two wide
 * columns at every card size; the flat ratio leaves room for a dish, one line
 * and a price even in a library preview.
 */
export function gridLayout(width: number, height: number, count: number): GridLayout {
  const columns = Math.max(1, Math.min(count, count <= 1 ? 1 : 2));
  const rows = Math.max(1, Math.ceil(count / columns));
  const gap = Math.round(Math.min(22, Math.max(8, Math.min(width, height) * 0.045)));
  const fitWidth = (width - gap * (columns - 1)) / columns;
  const fitHeight = (height - gap * (rows - 1)) / rows;
  const cardWidth = Math.max(72, Math.floor(Math.min(320, fitWidth)));
  const cardHeight = Math.max(48, Math.floor(Math.min(fitHeight, cardWidth / 2.05)));
  return {
    columns,
    rows,
    cardWidth,
    cardHeight,
    gap,
    width: columns * cardWidth + (columns - 1) * gap,
    height: rows * cardHeight + (rows - 1) * gap,
  };
}

export interface GridFrame extends GridLayout {
  /** The grid's top-left corner inside the frame (CSS px). */
  readonly left: number;
  readonly top: number;
}

/**
 * Places the grid in the useful top part of the frame. The remaining bottom
 * quarter stays clear for the library preview controls at every size.
 */
export function gridFrame(width: number, height: number, count: number): GridFrame {
  const narrow = width < 560;
  const padX = narrow ? 14 : Math.round(Math.min(34, Math.max(18, width * 0.032)));
  const topPad = narrow ? 16 : 24;
  const previewClearance = Math.ceil(height * 0.27);
  const usableHeight = Math.max(0, height - topPad - previewClearance);
  const layout = gridLayout(Math.max(0, width - padX * 2), usableHeight, count);
  const extraY = Math.max(0, usableHeight - layout.height);
  return {
    ...layout,
    left: Math.round((width - layout.width) / 2),
    top: Math.round(topPad + extraY * 0.35),
  };
}

/** Corner radius (CSS px) of a card; the DOM focus ring and the liquid share it. */
export function cornerRadius(width: number, height: number): number {
  return Math.round(Math.min(20, Math.max(9, Math.min(width, height) * 0.15)));
}

const ARROW_STEPS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as const;

export function isArrowKey(key: string): key is keyof typeof ARROW_STEPS {
  return Object.hasOwn(ARROW_STEPS, key);
}

/**
 * Where an arrow key moves the card at `index` among `count` slots laid out in
 * `columns` columns, or null at the grid's edge. Left and Right wrap across
 * rows like reading order; Up and Down keep the column.
 */
export function keyedIndex(key: string, index: number, count: number, columns: number): number | null {
  if (!isArrowKey(key) || index < 0 || index >= count) return null;
  const [dx, dy] = ARROW_STEPS[key];
  const next = index + dx + dy * columns;
  return next >= 0 && next < count ? next : null;
}
