"use client";

/**
 * @author: @dorianbaffier
 * @description: Smooth Drawer
 * @version: 2.0.0
 * @date: 2026-10-16
 * @license: MIT
 * @website: https://kokonutui.com
 * @github: https://github.com/kokonut-labs/kokonutui
 */

import { ChevronUp, CreditCard } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import {
  type CSSProperties,
  type PointerEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Drawer } from "vaul";
import { buttonVariants } from "./button";
import { cn } from "@/lib/utils";

export interface OrderItem {
  id: string;
  name: string;
  /** Variant line, e.g. "Sand · M". */
  detail?: string;
  /** Unit price. */
  price: number;
  quantity?: number;
}

export type DeliverySpeed = "standard" | "express";

export interface OrderSummary {
  delivery: DeliverySpeed;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface SmoothDrawerProps {
  title?: string;
  /** Line under the title. Defaults to the item count and arrival estimate. */
  description?: string;
  items?: OrderItem[];
  /** Tax rate applied to the subtotal. */
  taxRate?: number;
  /** ISO 4217 currency code. */
  currency?: string;
  triggerLabel?: string;
  confirmLabel?: string;
  /** Called with the final breakdown; the sheet closes afterwards. */
  onConfirm?: (summary: OrderSummary) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Portal target used to keep previews inside their own frame. */
  container?: HTMLElement | null;
  /** Extra classes for the sheet, useful when embedding it in a frame. */
  contentClassName?: string;
  /** Pixels reserved beneath the sheet in an embedded frame. */
  bottomOffset?: number;
  /** Start at the tall snap point so details are visible. */
  defaultExpanded?: boolean;
  /** Show delivery choices and the payment row. */
  showDelivery?: boolean;
  /** Show the subtotal, tax and total breakdown. */
  showSummary?: boolean;
  /** Scale spacing and type to the embedded container for dense previews. */
  compact?: boolean;
}

const DEFAULT_ITEMS: OrderItem[] = [
  { id: "overshirt", name: "Linen overshirt", detail: "Sand · M", price: 88 },
  {
    id: "socks",
    name: "Merino crew socks",
    detail: "Charcoal · 2 pairs",
    price: 14,
    quantity: 2,
  },
  { id: "tote", name: "Canvas tote", detail: "Natural", price: 32 },
];

const DELIVERY = {
  standard: { label: "Standard", price: 0, eta: "3–5 business days" },
  express: { label: "Express", price: 12, eta: "Tomorrow" },
} as const;

/** Visible height of the sheet at its first snap point. */
const PEEK_HEIGHT = 200;
/** Tallest the sheet gets, and the gap it keeps from the top of the screen. */
const MAX_SHEET_HEIGHT = 680;
const TOP_GAP = 24;

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/** Each digit slides in the direction the total moved. */
const digitVariants = {
  enter: (direction: number) => ({ y: `${direction * 70}%`, opacity: 0 }),
  center: { y: "0%", opacity: 1 },
  exit: (direction: number) => ({ y: `${direction * -70}%`, opacity: 0 }),
} satisfies Variants;

const fadeVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
} satisfies Variants;

function RollingAmount({ value, format }: { value: number; format: string }) {
  const reduceMotion = useReducedMotion();
  const previous = useRef(value);
  const direction = value >= previous.current ? 1 : -1;

  useEffect(() => {
    previous.current = value;
  }, [value]);

  const chars = format.split("");

  return (
    <span className="relative inline-flex tabular-nums">
      <span className="sr-only">{format}</span>
      <span aria-hidden="true" className="inline-flex">
        {chars.map((char, index) => {
          // Keyed from the right so cents stay put when dollars gain a digit.
          const slot = chars.length - index;
          if (char < "0" || char > "9") {
            return <span key={`s${slot}`}>{char}</span>;
          }
          return (
            <span
              className="relative inline-flex overflow-hidden"
              key={`d${slot}`}
            >
              <AnimatePresence
                custom={direction}
                initial={false}
                mode="popLayout"
              >
                <motion.span
                  animate="center"
                  className="inline-block"
                  custom={direction}
                  exit="exit"
                  initial="enter"
                  key={char}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  variants={reduceMotion ? fadeVariants : digitVariants}
                >
                  {char}
                </motion.span>
              </AnimatePresence>
            </span>
          );
        })}
      </span>
    </span>
  );
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export default function SmoothDrawer({
  title = "Order summary",
  description,
  items = DEFAULT_ITEMS,
  taxRate = 0.08,
  currency = "USD",
  triggerLabel = "Review order",
  confirmLabel = "Pay",
  onConfirm,
  open,
  defaultOpen = false,
  onOpenChange,
  container,
  contentClassName,
  bottomOffset = 0,
  defaultExpanded = false,
  showDelivery = true,
  showSummary = true,
  compact = false,
}: SmoothDrawerProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [delivery, setDelivery] = useState<DeliverySpeed>("standard");
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });
  const detailsRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const reduceMotion = useReducedMotion();
  const deliveryName = useId();

  useEffect(() => {
    const measure = () => {
      if (container) {
        const rect = container.getBoundingClientRect();
        setViewportSize({ width: rect.width, height: rect.height });
      } else {
        setViewportSize({ width: window.innerWidth, height: window.innerHeight });
      }
    };
    measure();
    if (container) {
      const observer = new ResizeObserver(measure);
      observer.observe(container);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [container]);

  const money = useMemo(
    () => new Intl.NumberFormat("en-US", { style: "currency", currency }),
    [currency]
  );

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * (item.quantity ?? 1),
    0
  );
  const shipping = DELIVERY[delivery].price;
  const tax = Math.round(subtotal * taxRate * 100) / 100;
  const total = subtotal + shipping + tax;
  const itemCount = items.reduce((sum, item) => sum + (item.quantity ?? 1), 0);
  const arrival =
    delivery === "express" ? "Arrives tomorrow" : "Arrives in 3–5 days";

  // Vaul measures snap points from the top of the window or embedded frame,
  // so the sheet is given an explicit height and the peek point is offset by
  // the gap above it. Embedded previews also cap the height proportionally:
  // a full-size cart sheet would otherwise be a blank pane in a small card.
  const viewportHeight = viewportSize.height;
  const viewportWidth = viewportSize.width;
  const compactUnit = viewportWidth ? viewportWidth / 100 : 4.2;
  const cu = (value: number) => value * compactUnit;
  const compactStyle = (style: CSSProperties) => (compact ? style : undefined);
  const topGap = container ? 0 : TOP_GAP;
  const proportionalHeight = container && viewportWidth ? viewportWidth * 0.52 : MAX_SHEET_HEIGHT;
  const sheetHeight = Math.max(
    96,
    Math.min(MAX_SHEET_HEIGHT, viewportHeight - bottomOffset - topGap, proportionalHeight)
  );
  const peekHeight = Math.min(PEEK_HEIGHT, Math.max(72, sheetHeight * 0.68));
  const snapPoints = useMemo(
    () => [`${peekHeight + Math.max(0, viewportHeight - sheetHeight)}px`, 1],
    [viewportHeight, sheetHeight, peekHeight]
  );

  const handleOpenChange = (next: boolean) => {
    if (open === undefined) {
      setInternalOpen(next);
    }
    if (next) {
      setExpanded(defaultExpanded);
    }
    onOpenChange?.(next);
  };

  const clearDragStyles = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const details = detailsRef.current;
    if (details) {
      details.style.transition = "";
      details.style.opacity = "";
      details.style.translate = "";
    }
  }, []);

  // Hand the details back to their class-driven transition.
  const setSnap = (next: boolean) => {
    clearDragStyles();
    setExpanded(next);
  };

  // While Vaul drags the sheet, the details track its position directly.
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const sheet = event.currentTarget;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const details = detailsRef.current;
      if (!(details && sheet.classList.contains("vaul-dragging"))) {
        return;
      }
      const containerTop = container?.getBoundingClientRect().top ?? 0;
      const peekTop = containerTop + viewportHeight - bottomOffset - peekHeight;
      const fullTop = containerTop + viewportHeight - bottomOffset - sheetHeight;
      const top = sheet.getBoundingClientRect().top;
      const progress = clamp01((peekTop - top) / (peekTop - fullTop || 1));
      details.style.transition = "none";
      details.style.opacity = String(progress);
      details.style.translate = reduceMotion
        ? ""
        : `0 ${Math.round((1 - progress) * 12)}px`;
    });
  };

  const handleConfirm = () => {
    onConfirm?.({ delivery, subtotal, shipping, tax, total });
    handleOpenChange(false);
  };

  return (
    // Vaul directly rather than shadcn's drawer: the snap points are Vaul's,
    // and shadcn's Base UI drawer isn't built on it.
    <Drawer.Root
      activeSnapPoint={snapPoints[expanded ? 1 : 0]}
      container={container}
      fadeFromIndex={0}
      onOpenChange={handleOpenChange}
      open={isOpen}
      setActiveSnapPoint={(point) => setSnap(point === 1)}
      snapPoints={snapPoints}
    >
      <Drawer.Trigger
        className={cn(
          buttonVariants({ variant: "outline" }),
          "h-10 rounded-lg px-4"
        )}
        style={compactStyle({
          height: cu(9.5),
          minHeight: 0,
          paddingLeft: cu(3.5),
          paddingRight: cu(3.5),
          borderRadius: cu(1.7),
          fontSize: cu(3.7),
        })}
      >
        {triggerLabel}
      </Drawer.Trigger>
      <Drawer.Portal container={container}>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Drawer.Content
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 mx-auto flex w-full max-w-[420px] flex-col rounded-t-2xl border border-zinc-200 border-b-0 bg-white outline-none dark:border-zinc-800 dark:bg-zinc-950",
            // Sit flush on the bottom edge even if the host styles dialogs with a
            // margin.
            "mb-0!",
            contentClassName
          )}
          onPointerCancel={clearDragStyles}
          onPointerMove={handlePointerMove}
          onPointerUp={clearDragStyles}
          style={{ height: sheetHeight, bottom: bottomOffset }}
        >
          <div className="flex h-full flex-col">
            <div
              aria-hidden="true"
              className="flex h-6 shrink-0 items-center justify-center"
              style={compactStyle({ height: cu(3) })}
            >
              <span
                className="h-1 w-9 rounded-full bg-zinc-300 dark:bg-zinc-700"
                style={compactStyle({ width: cu(8), height: cu(0.8) })}
              />
            </div>

            <div
              className="shrink-0 px-5 pt-1"
              style={compactStyle({
                paddingLeft: cu(4),
                paddingRight: cu(4),
                paddingTop: cu(0.3),
                paddingBottom: 0,
              })}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Drawer.Title
                    className="font-semibold text-[15px] text-zinc-900 tracking-tight dark:text-zinc-50"
                    style={compactStyle({ fontSize: cu(4), lineHeight: 1.15 })}
                  >
                    {title}
                  </Drawer.Title>
                  <Drawer.Description
                    className="mt-0.5 text-[13px] text-zinc-500 dark:text-zinc-400"
                    style={compactStyle({ fontSize: cu(3.2), lineHeight: 1.2 })}
                  >
                    {description ??
                      `${itemCount} ${itemCount === 1 ? "item" : "items"} · ${arrival}`}
                  </Drawer.Description>
                </div>
                <div className="shrink-0 text-right">
                  <p
                    className="text-[13px] text-zinc-500 dark:text-zinc-400"
                    style={compactStyle({ fontSize: cu(3.2), lineHeight: 1.2 })}
                  >
                    Total
                  </p>
                  <p
                    className="mt-0.5 font-semibold text-lg text-zinc-900 leading-6 tracking-tight dark:text-zinc-50"
                    style={compactStyle({ fontSize: cu(4.1), lineHeight: 1.15 })}
                  >
                    <RollingAmount format={money.format(total)} value={total} />
                  </p>
                </div>
              </div>

              <button
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 font-medium text-sm text-white outline-none transition-colors duration-150 ease-out hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white active:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:active:bg-zinc-300 dark:focus-visible:ring-offset-zinc-950 dark:hover:bg-zinc-200"
                onClick={handleConfirm}
                style={compactStyle({
                  height: cu(8),
                  minHeight: 0,
                  marginTop: cu(1.4),
                  borderRadius: cu(1.8),
                  fontSize: cu(3.5),
                })}
                type="button"
              >
                {confirmLabel}
              </button>

              <button
                aria-expanded={expanded}
                className="mt-1 flex h-10 w-full items-center justify-center gap-1.5 rounded-lg text-[13px] text-zinc-500 outline-none transition-colors duration-150 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:text-zinc-100"
                onClick={() => setSnap(!expanded)}
                style={compactStyle({
                  height: cu(6.2),
                  minHeight: 0,
                  marginTop: cu(0.5),
                  fontSize: cu(3.2),
                })}
                type="button"
              >
                {expanded ? "Hide details" : "Order details"}
                <ChevronUp
                  aria-hidden="true"
                  className={cn(
                    "size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
                    expanded && "rotate-180"
                  )}
                />
              </button>
            </div>

            <div
              className={cn(
                "min-h-0 flex-1 px-5 pb-6",
                "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:translate-y-0",
                expanded
                  ? "translate-y-0 overflow-y-auto opacity-100"
                  : "translate-y-3 overflow-hidden opacity-0"
              )}
              inert={!expanded}
              ref={detailsRef}
              style={compactStyle({
                paddingLeft: cu(4),
                paddingRight: cu(4),
                paddingBottom: cu(2.5),
              })}
            >
              <div
                className="border-zinc-200 border-t pt-4 dark:border-zinc-800"
                style={compactStyle({ paddingTop: cu(1.8) })}
              >
                <ul className="space-y-3">
                  {items.map((item, index) => (
                    <li
                      className="flex items-center gap-3"
                      key={item.id}
                      style={compactStyle({
                        gap: cu(2),
                        marginTop: index === 0 ? undefined : cu(1.7),
                      })}
                    >
                      <span
                        className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 font-medium text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                        style={compactStyle({
                          width: cu(7.5),
                          height: cu(7.5),
                          borderRadius: cu(1.5),
                          fontSize: cu(3.3),
                        })}
                      >
                        {item.name.charAt(0)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className="truncate font-medium text-sm text-zinc-900 dark:text-zinc-100"
                          style={compactStyle({ fontSize: cu(3.4), lineHeight: 1.2 })}
                        >
                          {item.name}
                        </p>
                        {item.detail ? (
                          <p
                            className="truncate text-[13px] text-zinc-500 dark:text-zinc-400"
                            style={compactStyle({ fontSize: cu(3), lineHeight: 1.2 })}
                          >
                            {item.detail}
                          </p>
                        ) : null}
                      </div>
                      <span
                        className="text-sm text-zinc-900 tabular-nums dark:text-zinc-100"
                        style={compactStyle({ fontSize: cu(3.3) })}
                      >
                        {money.format(item.price * (item.quantity ?? 1))}
                      </span>
                    </li>
                  ))}
                </ul>

                {showDelivery ? (
                <fieldset className="mt-5">
                  <legend className="font-medium text-[13px] text-zinc-500 dark:text-zinc-400">
                    Delivery
                  </legend>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(Object.keys(DELIVERY) as DeliverySpeed[]).map((speed) => {
                      const option = DELIVERY[speed];
                      const checked = delivery === speed;
                      return (
                        <label
                          className={cn(
                            "relative flex cursor-pointer flex-col rounded-xl border px-3 py-2.5 transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-zinc-400",
                            checked
                              ? "border-zinc-900 bg-zinc-50 dark:border-zinc-200 dark:bg-zinc-900"
                              : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
                          )}
                          key={speed}
                        >
                          <input
                            checked={checked}
                            className="sr-only"
                            name={deliveryName}
                            onChange={() => setDelivery(speed)}
                            type="radio"
                            value={speed}
                          />
                          <span className="flex items-baseline justify-between gap-2">
                            <span className="font-medium text-sm text-zinc-900 dark:text-zinc-100">
                              {option.label}
                            </span>
                            <span className="text-[13px] text-zinc-900 tabular-nums dark:text-zinc-100">
                              {option.price === 0
                                ? "Free"
                                : money.format(option.price)}
                            </span>
                          </span>
                          <span className="mt-0.5 text-[13px] text-zinc-500 dark:text-zinc-400">
                            {option.eta}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
                ) : null}

                {showSummary ? (
                <dl className="mt-5 space-y-1.5 text-sm tabular-nums">
                  <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                    <dt>Subtotal</dt>
                    <dd>{money.format(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                    <dt>Delivery</dt>
                    <dd>{shipping === 0 ? "Free" : money.format(shipping)}</dd>
                  </div>
                  <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                    <dt>Estimated tax</dt>
                    <dd>{money.format(tax)}</dd>
                  </div>
                  <div className="flex justify-between border-zinc-200 border-t pt-2 font-medium text-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
                    <dt>Total</dt>
                    <dd>{money.format(total)}</dd>
                  </div>
                </dl>
                ) : null}

                {showDelivery ? (
                <div className="mt-5 flex items-center gap-3 rounded-xl border border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
                  <CreditCard
                    aria-hidden="true"
                    className="size-4 text-zinc-500 dark:text-zinc-400"
                  />
                  <span className="flex-1 text-sm text-zinc-900 dark:text-zinc-100">
                    Visa ending 4242
                  </span>
                  <span className="text-[13px] text-zinc-500 dark:text-zinc-400">
                    Default
                  </span>
                </div>
                ) : null}
              </div>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
