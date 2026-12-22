"use client";

import { Minus, Plus, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Drawer } from "vaul";
import { cn } from "@/lib/utils";

export interface OrderReviewItem {
  id: string;
  name: string;
  detail: string;
  price: number;
  quantity: number;
  imageSrc: string;
  imageAlt?: string;
  width: number;
  height: number;
}

export interface OrderReviewProps {
  items: OrderReviewItem[];
  whatsappNumber: string;
  currency?: string;
  title?: string;
  description?: string;
  triggerLabel?: string;
  sendLabel?: string;
  undoWindowSeconds?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  container?: HTMLElement | null;
  contentClassName?: string;
  bottomOffset?: number;
  triggerClassName?: string;
}

interface PendingRemoval {
  item: OrderReviewItem;
  index: number;
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export default function OrderReview({
  items,
  whatsappNumber,
  currency = "GBP",
  title = "Review your order",
  description,
  triggerLabel = "Review order",
  sendLabel = "Send order on WhatsApp",
  undoWindowSeconds = 5,
  open,
  defaultOpen = false,
  onOpenChange,
  container,
  contentClassName,
  bottomOffset = 0,
  triggerClassName,
}: OrderReviewProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;
  const [orderItems, setOrderItems] = useState<OrderReviewItem[]>(items);
  const [pendingRemoval, setPendingRemoval] = useState<PendingRemoval | null>(null);
  const removalTimer = useRef<number | null>(null);
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });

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

  useEffect(
    () => () => {
      if (removalTimer.current !== null) window.clearTimeout(removalTimer.current);
    },
    [],
  );

  const money = useMemo(
    () => new Intl.NumberFormat("en-GB", { style: "currency", currency }),
    [currency],
  );

  const total = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const count = orderItems.reduce((sum, item) => sum + item.quantity, 0);
  const orderText = [
    `Order for ${title}`,
    ...orderItems.map(
      (item) =>
        `${item.quantity} × ${item.name} — ${money.format(item.price * item.quantity)}`,
    ),
    `Total: ${money.format(total)}`,
  ].join("\n");
  const whatsappHref = `https://wa.me/${digitsOnly(whatsappNumber)}?text=${encodeURIComponent(orderText)}`;

  const handleOpenChange = (next: boolean) => {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const changeQuantity = (id: string, delta: number) => {
    setOrderItems((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item,
      ),
    );
  };

  const removeItem = (item: OrderReviewItem, index: number) => {
    if (removalTimer.current !== null) window.clearTimeout(removalTimer.current);
    setOrderItems((current) => current.filter((row) => row.id !== item.id));
    setPendingRemoval({ item, index });
    removalTimer.current = window.setTimeout(() => {
      setPendingRemoval(null);
      removalTimer.current = null;
    }, Math.max(1, undoWindowSeconds) * 1000);
  };

  const undoRemoval = () => {
    if (!pendingRemoval) return;
    if (removalTimer.current !== null) window.clearTimeout(removalTimer.current);
    removalTimer.current = null;
    setOrderItems((current) => {
      const next = [...current];
      next.splice(Math.min(pendingRemoval.index, next.length), 0, pendingRemoval.item);
      return next;
    });
    setPendingRemoval(null);
  };

  const proportionalHeight = viewportSize.width ? viewportSize.width * 0.65 : 430;
  const sheetHeight = Math.max(
    150,
    Math.min(430, viewportSize.height - bottomOffset, proportionalHeight),
  );

  return (
    <Drawer.Root
      container={container}
      onOpenChange={handleOpenChange}
      open={isOpen}
    >
      <Drawer.Trigger
        className={cn(
          "inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 bg-white px-5 font-medium text-gray-900 text-sm outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-400",
          triggerClassName,
        )}
      >
        {triggerLabel}
      </Drawer.Trigger>
      <Drawer.Portal container={container}>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/45" />
        <Drawer.Content
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 mx-auto mb-0! flex w-full max-w-[560px] flex-col rounded-t-xl border border-gray-200 border-b-0 bg-white shadow-xl outline-none",
            contentClassName,
          )}
          style={{ height: sheetHeight, bottom: bottomOffset }}
        >
          <div className="flex h-full min-h-0 flex-col">
            <div aria-hidden="true" className="flex h-5 shrink-0 items-center justify-center">
              <span className="h-1 w-9 rounded-full bg-gray-300" />
            </div>
            <div className="flex shrink-0 items-start justify-between gap-4 px-5 pb-3">
              <div className="min-w-0">
                <Drawer.Title
                  className="font-semibold text-gray-900 text-lg tracking-tight"
                  data-order-title
                >
                  {title}
                </Drawer.Title>
                <Drawer.Description
                  className="mt-1 text-gray-600 text-sm"
                  data-order-description
                >
                  {description ?? `${count} ${count === 1 ? "dish" : "dishes"} · check before sending`}
                </Drawer.Description>
              </div>
              <Drawer.Close
                aria-label="Close order review"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-gray-600 outline-none transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-gray-400"
                data-order-close
              >
                <X aria-hidden="true" className="size-5" />
              </Drawer.Close>
            </div>

            {pendingRemoval ? (
              <div
                className="mx-5 mb-3 flex shrink-0 items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-gray-700 text-sm"
                data-order-undo
                role="status"
              >
                <span className="min-w-0 truncate">{pendingRemoval.item.name} removed.</span>
                <button
                  className="min-h-11 shrink-0 rounded-md px-3 font-medium text-gray-900 underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
                  onClick={undoRemoval}
                  type="button"
                >
                  Undo
                </button>
              </div>
            ) : null}

            <ul className="min-h-0 flex-1 space-y-4 overflow-y-auto border-gray-200 border-t px-5 py-4" data-order-list>
              {orderItems.map((item, index) => (
                <li className="flex items-start gap-4" data-order-row key={item.id}>
                  <img
                    alt={item.imageAlt ?? ""}
                    className="size-16 shrink-0 rounded-sm object-cover"
                    data-order-image
                   
                    height={item.height}
                    src={item.imageSrc}
                    width={item.width}
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-gray-900 text-sm" data-order-name>
                      {item.name}
                    </h3>
                    <p className="mt-1 text-gray-600 text-xs" data-order-detail>
                      {item.detail}
                    </p>

                    <div className="mt-2 flex items-center gap-2" data-order-quantity>
                      <span className="text-gray-600 text-xs">Qty</span>
                      <button
                        aria-label={`One less ${item.name}`}
                        className="inline-flex size-8 items-center justify-center rounded-md border border-gray-300 text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-400 disabled:opacity-40"
                        disabled={item.quantity <= 1}
                        onClick={() => changeQuantity(item.id, -1)}
                        type="button"
                      >
                        <Minus aria-hidden="true" className="size-4" />
                      </button>
                      <span className="min-w-5 text-center font-medium text-gray-900 text-sm tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        aria-label={`One more ${item.name}`}
                        className="inline-flex size-8 items-center justify-center rounded-md border border-gray-300 text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-400"
                        onClick={() => changeQuantity(item.id, 1)}
                        type="button"
                      >
                        <Plus aria-hidden="true" className="size-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <p className="font-medium text-gray-900 text-sm tabular-nums" data-order-price>
                      {money.format(item.price * item.quantity)}
                    </p>
                    <button
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex size-9 items-center justify-center rounded-md text-gray-500 outline-none transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-gray-400"
                      onClick={() => removeItem(item, index)}
                      type="button"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
              {orderItems.length === 0 ? (
                <li className="py-5 text-center text-gray-600 text-sm">
                  No dishes in the order.
                </li>
              ) : null}
            </ul>

            <div className="shrink-0 border-gray-200 border-t px-5 py-4" data-order-footer>
              <div className="flex items-center justify-between font-medium text-gray-900 text-sm tabular-nums">
                <span>Total</span>
                <span>{money.format(total)}</span>
              </div>
              {orderItems.length ? (
                <a
                  className="mt-3 flex min-h-11 items-center justify-center rounded-lg bg-gray-900 px-4 font-medium text-sm text-white outline-none transition-colors hover:bg-gray-700 focus-visible:ring-2 focus-visible:ring-gray-500 focus-visible:ring-offset-2"
                  data-order-send
                  href={whatsappHref}
                  rel="noreferrer"
                  target="_blank"
                >
                  {sendLabel}
                </a>
              ) : (
                <p className="mt-3 text-center text-gray-600 text-sm">
                  Add a dish before sending.
                </p>
              )}
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
