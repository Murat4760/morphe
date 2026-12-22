'use client';

// The DOM half of the upstream demo: real HTML cards laid out by CSS grid and
// moved by Motion. The cards carry no fill of their own: each one registers a
// handle with the store, and the renderer pours liquid glass under it every
// frame. This menu port keeps the same measurement and layout-animation model,
// but removes the upstream demo's panel, filtering, drag and GUI controls.

import {
  LayoutGroup,
  motion,
  MotionConfig,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'motion/react';
import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type RefObject,
} from 'react';

import { CARD_BY_ID, type CardData } from './cards';
import {
  cornerRadius,
  gridFrame,
  isArrowKey,
  keyedIndex,
  type CardHandle,
  type GridLayout,
  type LayoutStore,
} from './layout-store';

interface Size {
  readonly width: number;
  readonly height: number;
}

const ENTER_DELAY = 0.18;
const ENTER_STAGGER = 0.08;
const HELP_ID = 'liquid-menu-cards-help';

function useElementSize(ref: RefObject<HTMLElement | null>): Size {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      setSize((current) => (current.width === width && current.height === height ? current : { width, height }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}


function createCardHandle(
  id: string,
  x: MotionValue<number>,
  y: MotionValue<number>,
  scale: MotionValue<number>,
  rotate: MotionValue<number>,
): CardHandle {
  let element: CardHandle['element'] = null;
  let hovered = false;
  let controlled = false;
  return {
    id,
    layer: 'grid',
    x,
    y,
    scale,
    rotate,
    present: true,
    get element() {
      return element;
    },
    get hovered() {
      return hovered || controlled;
    },
    setElement(next) {
      element = next;
    },
    setHovered(next) {
      hovered = next;
    },
    setControlled(next) {
      controlled = next;
    },
  };
}

/** Registers a card with the store so the renderer can read it each frame. */
function useCardHandle(store: LayoutStore, id: string, values: {
  x: MotionValue<number>;
  y: MotionValue<number>;
  scale: MotionValue<number>;
  rotate: MotionValue<number>;
}) {
  const { x, y, scale, rotate } = values;
  const handle = useMemo<CardHandle>(() => createCardHandle(id, x, y, scale, rotate), [id, x, y, scale, rotate]);
  useLayoutEffect(() => store.register(handle), [store, handle]);
  return handle;
}

interface CardProps {
  readonly card: CardData;
  readonly store: LayoutStore;
  readonly layout: GridLayout;
  readonly enterDelay: number;
  readonly active: boolean;
  readonly spring: { readonly stiffness: number; readonly damping: number };
  readonly onMoved: (id: string) => void;
}

function MenuCard({ card, store, layout, enterDelay, active, spring, onMoved }: CardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  // A fast layout move tilts the card a little, like a tray of liquid swinging.
  const tilt = useTransform(useVelocity(x), [-1800, 1800], [-7, 7], { clamp: true });
  const rotate = useSpring(tilt, { stiffness: 320, damping: 24 });
  const handle = useCardHandle(store, card.id, { x, y, scale, rotate });

  useLayoutEffect(() => {
    handle.setControlled(active);
  }, [active, handle]);

  const setRef = useCallback(
    (node: HTMLElement | null) => {
      handle.setElement(node);
    },
    [handle],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!event.altKey || event.ctrlKey || event.metaKey || !isArrowKey(event.key)) return;
    // Alt+Arrow is the browser's Back/Forward on Windows and Linux: swallow it on
    // a card even at the grid's edge, where the card stays put.
    event.preventDefault();
    const visible = store.visible();
    const next = keyedIndex(event.key, visible.indexOf(card.id), visible.length, layout.columns);
    if (next !== null && store.move(card.id, next)) onMoved(card.id);
  };

  const { cardWidth: width, cardHeight: height } = layout;
  const layoutSpring = { type: 'spring', stiffness: spring.stiffness, damping: spring.damping } as const;
  const title = Math.round(Math.min(24, Math.max(11, width * 0.085)) * 10) / 10;
  const body = Math.round(Math.min(15, Math.max(8.5, width * 0.052)) * 10) / 10;
  const price = Math.round(Math.min(15, Math.max(10, width * 0.06)) * 10) / 10;
  const pad = Math.round(Math.min(24, Math.max(8, width * 0.085)));

  return (
    <motion.article
      ref={setRef}
      data-card={card.id}
      aria-describedby={HELP_ID}
      tabIndex={0}
      layout
      whileHover={{ scale: 1.03 }}
      whileFocus={{ scale: 1.03 }}
      transition={{ layout: layoutSpring }}
      onHoverStart={() => {
        handle.setHovered(true);
      }}
      onHoverEnd={() => {
        handle.setHovered(false);
      }}
      onFocus={() => {
        handle.setHovered(true);
      }}
      onBlur={() => {
        handle.setHovered(false);
      }}
      onKeyDown={onKeyDown}
      style={{
        x,
        y,
        scale,
        rotate,
        width,
        height,
        borderRadius: cornerRadius(width, height),
        zIndex: active ? 3 : 1,
      }}
      className="relative cursor-default select-text text-left text-[#f4f1eb] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-white/70"
    >
      <motion.span
        layout="position"
        className="absolute flex min-w-0 flex-col [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]"
        style={{ left: pad, right: pad, top: Math.max(7, Math.round(pad * 0.72)), bottom: Math.max(7, Math.round(pad * 0.62)) }}
        initial={enterDelay < 0 ? false : { opacity: 0, filter: 'blur(7px)' }}
        animate={{ opacity: active ? 1 : 0.94, filter: 'blur(0px)' }}
        transition={{ ...(enterDelay < 0 ? { duration: 0.2 } : { duration: 0.42, delay: enterDelay }), layout: layoutSpring }}
      >
        <span className="min-w-0 truncate font-semibold tracking-[-0.01em]" style={{ fontSize: title, lineHeight: 1.08 }}>
          {card.title}
        </span>
        <span
          className="mt-[0.22em] min-w-0 overflow-hidden text-white/68"
          style={{
            fontSize: body,
            lineHeight: 1.22,
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            WebkitLineClamp: 2,
          }}
        >
          {card.line}
        </span>
        <span className="mt-auto pt-[0.2em] font-medium tabular-nums text-white/88" style={{ fontSize: price, lineHeight: 1 }}>
          {card.price}
        </span>
      </motion.span>
    </motion.article>
  );
}

export function LiquidCards({ store, activeId = null }: { readonly store: LayoutStore; readonly activeId?: string | null }) {
  const state = useSyncExternalStore(store.subscribe, store.getState, store.getState);
  const bounds = useRef<HTMLDivElement | null>(null);
  const grid = useRef<HTMLDivElement | null>(null);
  const size = useElementSize(bounds);
  const focused = useRef<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const visible = store.visible(state);
  const spring = { stiffness: state.stiffness, damping: state.damping };
  const frame = gridFrame(size.width, size.height, Math.max(1, visible.length));
  const visibleKey = visible.join(',');
  const [entry, setEntry] = useState({ key: visibleKey, entering: visible });
  if (entry.key !== visibleKey) {
    const before = new Set(entry.key.split(','));
    setEntry({ key: visibleKey, entering: visible.filter((id) => !before.has(id)) });
  }
  const { entering } = entry;

  const onMoved = useCallback(
    (id: string) => {
      const shown = store.visible();
      const title = CARD_BY_ID.get(id)?.title ?? id;
      setAnnouncement(`${title} moved to position ${shown.indexOf(id) + 1} of ${shown.length}`);
    },
    [store],
  );

  // A reorder moves DOM nodes, and moving the focused card can drop focus to the
  // body. Put it back on the same card.
  useLayoutEffect(() => {
    const id = focused.current;
    if (!id || (document.activeElement !== document.body && document.activeElement !== null)) return;
    grid.current?.querySelector<HTMLElement>(`[data-card="${id}"]`)?.focus({ preventScroll: true });
  }, [visibleKey]);

  const ready = size.width > 0 && size.height > 0;

  return (
    <MotionConfig reducedMotion="user">
      <div ref={bounds} className="absolute inset-0 isolate z-[1] overflow-hidden">
        <p id={HELP_ID} className="sr-only">
          Hover or focus a card to move the liquid surface. Alt and an arrow key reorder the focused card.
        </p>
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>

        {ready ? (
          <LayoutGroup>
            <div
              ref={grid}
              className="absolute"
              onFocus={(event) => {
                focused.current = event.target.closest('[data-card]')?.getAttribute('data-card') ?? null;
              }}
              onBlur={(event) => {
                const next = event.relatedTarget;
                if (!(next instanceof Node && grid.current?.contains(next))) focused.current = null;
              }}
              style={{
                left: frame.left,
                top: frame.top,
                width: frame.width,
                height: frame.height,
                display: 'grid',
                gridTemplateColumns: `repeat(${frame.columns}, ${frame.cardWidth}px)`,
                gridAutoRows: `${frame.cardHeight}px`,
                gap: frame.gap,
              }}
            >
              {visible.map((id) => {
                const card = CARD_BY_ID.get(id)!;
                const rank = entering.indexOf(id);
                return (
                  <MenuCard
                    key={id}
                    card={card}
                    store={store}
                    layout={frame}
                    enterDelay={rank < 0 ? -1 : ENTER_DELAY + rank * ENTER_STAGGER}
                    active={activeId === id}
                    spring={spring}
                    onMoved={onMoved}
                  />
                );
              })}
            </div>
          </LayoutGroup>
        ) : null}
      </div>
    </MotionConfig>
  );
}
