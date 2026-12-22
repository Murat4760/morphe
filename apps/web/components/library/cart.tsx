"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Image from "next/image";
import { storageKey } from "@/lib/cart-storage.mjs";
import { groupedItems, warningsFor } from "@/lib/cart-utils.mjs";
import { encode } from "@/lib/master-code.mjs";
import { items as libraryItems } from "@/library/index.generated";
import type { Item } from "@/library/types";
import CopyTextButton from "./CopyTextButton";

type CartContextValue = {
  ids: string[];
  items: Item[];
  count: number;
  isOpen: boolean;
  sessionOnly: boolean;
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  has: (id: string) => boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const byId = new Map(libraryItems.map((item) => [item.id, item]));

const listeners = new Set<() => void>();
let memorySnapshot: string | null = null;
let sessionOnlyStorage = false;

function snapshot() {
  if (memorySnapshot !== null) return memorySnapshot;
  try {
    return window.localStorage.getItem(storageKey) ?? "[]";
  } catch {
    return "[]";
  }
}

function serverSnapshot() {
  return "[]";
}

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey) {
      memorySnapshot = null;
      sessionOnlyStorage = false;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function parseStoredIds(raw: string) {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id): id is string => typeof id === "string" && byId.has(id)))];
  } catch {
    return [];
  }
}

function writeStoredIds(ids: string[]) {
  const serialized = JSON.stringify(ids);
  let written = false;
  try {
    window.localStorage.setItem(storageKey, serialized);
    written = window.localStorage.getItem(storageKey) === serialized;
  } catch {
    written = false;
  }
  memorySnapshot = written ? null : serialized;
  sessionOnlyStorage = !written;
  notify();
}

export function cartCopyText(items: Item[]) {
  const numbers = items.map((item) => item.n);
  const lines = items.map((item) => `${item.id} ${item.name} (${item.slots[0]})`);
  return [`Morphe master ID: ${encode(numbers)}`, ...lines, "Use the morphe skill to place these."].join("\n");
}

export function CartProvider({ children }: { children: ReactNode }) {
  const rawIds = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const ids = useMemo(() => parseStoredIds(rawIds), [rawIds]);
  const [isOpen, setIsOpen] = useState(false);
  const sessionOnly = sessionOnlyStorage;

  const add = useCallback(
    (id: string) => {
      if (!byId.has(id) || ids.includes(id)) return;
      writeStoredIds([...ids, id]);
    },
    [ids],
  );
  const remove = useCallback(
    (id: string) => {
      writeStoredIds(ids.filter((stored) => stored !== id));
    },
    [ids],
  );
  const clear = useCallback(() => writeStoredIds([]), []);
  const has = useCallback((id: string) => ids.includes(id), [ids]);

  const items = useMemo(() => ids.map((id) => byId.get(id)).filter((item): item is Item => Boolean(item)), [ids]);
  const value = useMemo<CartContextValue>(
    () => ({
      ids,
      items,
      count: items.length,
      isOpen,
      sessionOnly,
      add,
      remove,
      clear,
      has,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
    }),
    [ids, items, isOpen, sessionOnly, add, remove, clear, has],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer />
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}

export function CartButton() {
  const { count, openCart } = useCart();
  return (
    <button type="button" className="m-btn m-btn-quiet gap-2.5 px-3" onClick={openCart}>
      Cart{" "}
      <span className="m-num m-code min-w-[2ch] text-right" data-chosen={count > 0 ? "true" : undefined}>
        {count}
      </span>
    </button>
  );
}

function CartDrawer() {
  const { items, isOpen, closeCart, remove, clear, sessionOnly } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const copyText = useMemo(() => (items.length ? cartCopyText(items) : ""), [items]);
  const code = useMemo(() => (items.length ? encode(items.map((item) => item.n)) : ""), [items]);
  const warnings = warningsFor(items);
  const groups = groupedItems(items);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const html = document.documentElement;
    const body = document.body;
    const htmlOverflow = html.style.overflow;
    const bodyOverflow = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = htmlOverflow;
      body.style.overflow = bodyOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!pendingFocus.current || !isOpen) return;
    const target = pendingFocus.current;
    pendingFocus.current = null;
    requestAnimationFrame(() => {
      const dialog = dialogRef.current;
      const selector = target === "close" ? "[data-cart-close]" : `[data-remove-item="${target}"]`;
      (dialog?.querySelector(selector) as HTMLButtonElement | null)?.focus();
    });
  }, [items, isOpen]);

  const removeWithFocus = (id: string) => {
    const shown = groups.flatMap(([, rows]) => rows);
    const index = shown.findIndex((item) => item.id === id);
    const survivor = shown[index + 1] ?? shown[index - 1];
    pendingFocus.current = survivor?.id ?? "close";
    remove(id);
  };

  const clearWithFocus = () => {
    pendingFocus.current = "close";
    clear();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-title"
      className="m-shell m-0 ml-auto h-full max-h-none w-full max-w-[440px] border-l border-m-line bg-m-sheet p-0 text-m-ink backdrop:bg-black/70"
      onClose={closeCart}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeCart();
      }}
    >
      <div className="flex h-full min-h-0 flex-col px-5 pt-5 pb-4 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="cart-title" className="m-title text-m-24">
              Library cart
            </h2>
            <p className="mt-1 text-m-15 text-m-muted">
              <span className="m-num font-normal text-m-muted">{items.length}</span> item{items.length === 1 ? "" : "s"}
            </p>
          </div>
          <button type="button" data-cart-close className="m-btn m-btn-quiet" onClick={closeCart}>
            Close
          </button>
        </div>

        {sessionOnly && (
          <p className="m-note mt-4" role="note">
            Browser storage is unavailable, so this cart lasts only for this session.
          </p>
        )}

        {warnings.length > 0 && (
          <div className="m-note mt-4" role="note" aria-label="Cart warnings">
            <ul className="grid gap-1">
              {warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="m-scroll mt-5 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
          {items.length === 0 ? (
            <p className="text-m-17 text-m-ink-2">The cart is empty. Add components from the library grid.</p>
          ) : (
            groups.map(([slot, slotItems]) => (
              <section key={slot} className="mb-6" aria-labelledby={`cart-${slot}`}>
                <h3 id={`cart-${slot}`} className="m-code text-m-muted">
                  {slot}
                </h3>
                <ul className="mt-2">
                  {slotItems.map((item) => (
                    <li key={item.id} className="m-entry border-b border-m-rule py-3 last:border-b-0">
                      <span className="m-num pt-px">{item.n}</span>
                      <div className="flex min-w-0 items-start gap-3">
                        <Image
                          src={`/library/loops/${item.id.toLowerCase()}.webp`}
                          alt=""
                          width={64}
                          height={48}
                          unoptimized
                          className="h-12 w-16 shrink-0 bg-paper object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold leading-snug">{item.name}</p>
                          <p className="m-code mt-1 text-m-muted">{item.id}</p>
                          <p className="text-m-15 text-m-muted">{item.slots.join(", ")}</p>
                        </div>
                        <button
                          type="button"
                          data-remove-item={item.id}
                          aria-label={`Remove ${item.name}`}
                          className="m-btn m-btn-quiet shrink-0 px-3"
                          onClick={() => removeWithFocus(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>

        <div className="border-t border-m-rule pt-4">
          {items.length > 0 && (
            <div className="mb-3">
              <p className="text-m-15 text-m-muted">Master ID</p>
              <p className="m-code mt-0.5 break-all text-m-17 text-m-hand">{code}</p>
            </div>
          )}
          <div className="flex flex-wrap items-start gap-3">
            {items.length > 0 && (
              <CopyTextButton text={copyText} className="m-btn">
                Copy master ID
              </CopyTextButton>
            )}
            {items.length > 0 && (
              <button type="button" className="m-btn m-btn-quiet" onClick={clearWithFocus}>
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
