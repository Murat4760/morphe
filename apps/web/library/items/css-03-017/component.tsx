"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./swipe-row-actions.css";
import "./inbox.css";

export type SwipeSavedDish = {
  id: string;
  title: string;
  detail: string;
  meta: string;
  fresh?: boolean;
};

export type SwipeRowAction = "archive" | "delete";

export type SwipeSavedDishesProps = {
  items: readonly SwipeSavedDish[];
  title?: string;
  eyebrow?: string;
  helpText?: string;
  openFirstOnMount?: boolean;
  reducedMotion?: boolean;
  onAction?: (id: string, action: SwipeRowAction) => void;
  className?: string;
};

type SwipeListItem = HTMLLIElement & {
  _swipe?: boolean;
  _shut?: () => void;
  _open?: () => void;
  reset?: () => void;
};

function token(element: HTMLElement, name: string, fallback: string) {
  return getComputedStyle(element).getPropertyValue(name).trim() || fallback;
}

// rubber: the further past a stop you pull, the less it gives, never more than lim
function rubber(over: number, lim: number) {
  return lim * (1 - 1 / ((over / lim) * 0.6 + 1));
}

export default function SwipeSavedDishes({
  items,
  title = "Saved dishes",
  eyebrow = "Shortlist",
  helpText = "Swipe a dish left for Archive and Delete, all the way to archive it. Or use the dots button, then Escape to close.",
  openFirstOnMount = false,
  reducedMotion,
  onAction,
  className,
}: SwipeSavedDishesProps) {
  const rootRef = useRef<HTMLElement>(null);
  const restoreRef = useRef<HTMLButtonElement>(null);
  const reactId = useId().replace(/:/g, "");
  const [status, setStatus] = useState("");
  const [removed, setRemoved] = useState(0);
  const visibleCount = Math.max(0, items.length - removed);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motionReduced = () => reducedMotion ?? reduceQuery.matches;
    let openRow: SwipeListItem | null = null;
    const rows = Array.from(root.querySelectorAll<SwipeListItem>(".swipe"));
    const cleanups: Array<() => void> = [];

    function setup(li: SwipeListItem) {
      if (li._swipe) return () => undefined;
      li._swipe = true;
      const face = li.querySelector<HTMLElement>(".swipe-face")!;
      const acts = li.querySelector<HTMLElement>(".swipe-actions")!;
      const more = li.querySelector<HTMLButtonElement>(".swipe-more")!;
      const archive = li.querySelector<HTMLButtonElement>(".swipe-archive")!;
      const del = li.querySelector<HTMLButtonElement>(".swipe-delete")!;
      if (!face || !acts || !more || !archive || !del) return () => undefined;

      const controller = new AbortController();
      const { signal } = controller;
      let x = 0;
      let drag: { id: number; x0: number; y0: number; from: number; dir: "x" | null } | null = null;
      let anims: Animation[] = [];
      let gone = false;
      let skipClick = false;
      let clickTimer = 0;

      function open() {
        return parseFloat(getComputedStyle(li).getPropertyValue("--swipe-open")) || 160;
      }
      function full() {
        return li.offsetWidth * 0.55;
      }
      function stop() {
        anims.forEach((anim) => {
          anim.cancel();
        });
        anims = [];
      }
      function paint(v: number) {
        face.style.transform = `translateX(${v.toFixed(1)}px)`;
        acts.style.width = `${Math.max(open(), -v).toFixed(1)}px`;
      }
      function set(v: number) {
        stop();
        x = v;
        paint(v);
        li.classList.toggle("is-full", -v > full());
      }
      function here() {
        const matrix = getComputedStyle(face).transform;
        return matrix && matrix !== "none"
          ? parseFloat(matrix.slice(matrix.indexOf("(") + 1, -1).split(",")[4]) || 0
          : x;
      }
      function glide(to: number, ms: number, easing: string, then?: () => void) {
        const from = here();
        x = to;
        if (motionReduced()) {
          set(to);
          if (then) then();
          return;
        }
        stop();
        const options: KeyframeAnimationOptions = { duration: ms, easing };
        const widthFor = (v: number) => `${Math.max(open(), -v)}px`;
        anims = [
          face.animate(
            [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
            options,
          ),
          acts.animate([{ width: widthFor(from) }, { width: widthFor(to) }], options),
        ];
        paint(to);
        anims[0].onfinish = () => {
          stop();
          if (then) then();
        };
      }
      function state(isOpen: boolean) {
        more.setAttribute("aria-expanded", isOpen ? "true" : "false");
        acts.inert = !isOpen;
        if (isOpen && openRow && openRow !== li) openRow._shut?.();
        if (isOpen) openRow = li;
        else if (openRow === li) openRow = null;
      }
      function snapOpen() {
        li.classList.remove("is-full");
        state(true);
        glide(-open(), 520, token(li, "--ease-spring", "ease-out"));
      }
      function shut() {
        li.classList.remove("is-full");
        state(false);
        glide(0, 280, token(li, "--ease-out", "ease-out"));
      }
      li._shut = shut;
      li._open = snapOpen;

      function act(kind: SwipeRowAction) {
        if (gone) return;
        gone = true;
        state(false);
        let next = li.nextElementSibling as HTMLElement | null;
        while (next && (next.hidden || !next.querySelector(".swipe-more"))) next = next.nextElementSibling as HTMLElement | null;
        let prev = li.previousElementSibling as HTMLElement | null;
        while (prev && prev.hidden) prev = prev.previousElementSibling as HTMLElement | null;
        const hadFocus = li.contains(document.activeElement);
        if (kind === "archive") li.classList.add("is-full");
        function done() {
          li.hidden = true;
          if (hadFocus) {
            const target = next || prev;
            const button = target?.querySelector<HTMLButtonElement>(".swipe-more");
            button?.focus();
          }
          li.dispatchEvent(new CustomEvent("action", { bubbles: true, detail: { action: kind } }));
        }
        glide(-li.offsetWidth, 240, token(li, "--ease-in", "ease-in"), () => {
          if (motionReduced()) {
            done();
            return;
          }
          const height = li.offsetHeight;
          li.animate(
            [{ height: `${height}px`, opacity: 1 }, { height: "0px", opacity: 0 }],
            { duration: 280, easing: token(li, "--ease-inout", "ease") },
          ).onfinish = done;
          li.style.height = "0px";
        });
      }

      const onPointerDown = (event: PointerEvent) => {
        if (gone || event.button !== 0) return;
        drag = { id: event.pointerId, x0: event.clientX, y0: event.clientY, from: here(), dir: null };
      };
      const onPointerMove = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.id) return;
        const dx = event.clientX - drag.x0;
        const dy = event.clientY - drag.y0;
        if (!drag.dir) {
          if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
            drag.dir = "x";
            try {
              face.setPointerCapture(event.pointerId);
            } catch {
              // The pointer may already have been released by the browser.
            }
            if (openRow && openRow !== li) openRow._shut?.();
            set(drag.from);
            li.classList.add("is-dragging");
          } else if (Math.abs(dy) > 8) {
            drag = null;
            return;
          } else {
            return;
          }
        }
        const raw = drag.from + dx;
        const width = li.offsetWidth;
        let v = raw;
        if (raw > 0) v = rubber(raw, 36);
        else if (raw < -width * 0.8) v = -width * 0.8 - rubber(-width * 0.8 - raw, 40);
        set(v);
      };
      const onPointerUp = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.id) return;
        const was = drag.dir;
        drag = null;
        li.classList.remove("is-dragging");
        if (was !== "x") {
          if (openRow && !more.contains(event.target as Node)) openRow._shut?.();
          return;
        }
        skipClick = true;
        clickTimer = window.setTimeout(() => {
          skipClick = false;
        }, 0);
        if (event.type !== "pointercancel" && -x > full()) act("archive");
        else if (-x > open() / 2) snapOpen();
        else shut();
      };
      const onMoreClick = () => {
        if (skipClick) return;
        if (more.getAttribute("aria-expanded") === "true") shut();
        else {
          snapOpen();
          archive.focus({ preventScroll: true });
        }
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (gone) return;
        const isOpen = more.getAttribute("aria-expanded") === "true";
        if (event.key === "ArrowLeft" && event.target === more && !isOpen) {
          event.preventDefault();
          snapOpen();
          archive.focus({ preventScroll: true });
        } else if ((event.key === "Escape" || event.key === "ArrowRight") && isOpen) {
          event.preventDefault();
          shut();
          more.focus();
        }
      };
      const onArchiveClick = () => act("archive");
      const onDeleteClick = () => act("delete");

      face.addEventListener("pointerdown", onPointerDown, { signal });
      face.addEventListener("pointermove", onPointerMove, { signal });
      face.addEventListener("pointerup", onPointerUp, { signal });
      face.addEventListener("pointercancel", onPointerUp, { signal });
      more.addEventListener("click", onMoreClick, { signal });
      li.addEventListener("keydown", onKeyDown, { signal });
      archive.addEventListener("click", onArchiveClick, { signal });
      del.addEventListener("click", onDeleteClick, { signal });

      li.reset = () => {
        gone = false;
        li.hidden = false;
        li.style.height = "";
        li.classList.remove("is-full");
        state(false);
        set(0);
      };
      li.classList.add("is-ready");
      state(false);
      set(0);

      return () => {
        controller.abort();
        window.clearTimeout(clickTimer);
        stop();
        li.getAnimations().forEach((anim) => anim.cancel());
        if (openRow === li) openRow = null;
        li.classList.remove("is-ready", "is-full", "is-dragging");
        face.style.transform = "";
        acts.style.width = "";
        acts.inert = false;
        more.setAttribute("aria-expanded", "false");
        delete li._swipe;
        delete li._shut;
        delete li._open;
        delete li.reset;
      };
    }

    for (const row of rows) cleanups.push(setup(row));
    const openTimer = openFirstOnMount
      ? window.setTimeout(() => rows[0]?._open?.(), 450)
      : 0;

    return () => {
      window.clearTimeout(openTimer);
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [items, openFirstOnMount, reducedMotion]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const listener = (event: Event) => {
      const actionEvent = event as CustomEvent<{ action: SwipeRowAction }>;
      const row = event.target as SwipeListItem;
      if (!root.contains(row) || (actionEvent.detail?.action !== "archive" && actionEvent.detail?.action !== "delete")) return;
      const title = row.querySelector("strong")?.textContent ?? "dish";
      const remaining = Array.from(root.querySelectorAll<HTMLElement>(".swipe")).filter((item) => !item.hidden).length;
      setRemoved(items.length - remaining);
      setStatus(
        `${actionEvent.detail.action === "archive" ? "Archived" : "Deleted"} “${title}”. ${
          remaining ? `${remaining} left in the shortlist.` : "Shortlist empty."
        }`,
      );
      const id = row.getAttribute("data-dish-id");
      if (id) onAction?.(id, actionEvent.detail.action);
      if (!remaining) window.setTimeout(() => restoreRef.current?.focus(), 0);
    };
    root.addEventListener("action", listener);
    return () => root.removeEventListener("action", listener);
  }, [items, onAction]);

  const restore = () => {
    const root = rootRef.current;
    if (!root) return;
    const rows = Array.from(root.querySelectorAll<SwipeListItem>(".swipe"));
    rows.forEach((row) => row.reset?.());
    setRemoved(0);
    setStatus(`All ${items.length} dishes are back.`);
    rows[0]?.querySelector<HTMLButtonElement>(".swipe-more")?.focus();
  };

  return (
    <section
      aria-labelledby={`${reactId}-heading`}
      className={["swipe-inbox", "inbox", "sheet", className].filter(Boolean).join(" ")}
      ref={rootRef}
    >
      <header className="in-head">
        <p className="app">{eyebrow}</p>
        <h2 id={`${reactId}-heading`}>
          {title} <span className="count num">{visibleCount}</span>
        </h2>
      </header>
      <ul className="rows">
        {items.map((item, index) => {
          const messageId = `${reactId}-m${index}`;
          const actionsId = `${reactId}-a${index}`;
          return (
            <li className={`swipe${item.fresh ? " is-unread" : ""}`} data-dish-id={item.id} key={item.id}>
              <div className="swipe-face">
                <span className="dot" aria-hidden="true" />
                <div className="msg">
                  <p className="msg-top">
                    <strong id={messageId}>{item.title}</strong>
                    <span className="when num">{item.meta}</span>
                  </p>
                  <p className="msg-text">{item.detail}</p>
                </div>
                <button
                  aria-controls={actionsId}
                  aria-expanded="false"
                  aria-label={`Actions for ${item.title}`}
                  className="swipe-more"
                  type="button"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <circle cx="5" cy="12" r="1.8" />
                    <circle cx="12" cy="12" r="1.8" />
                    <circle cx="19" cy="12" r="1.8" />
                  </svg>
                </button>
              </div>
              <div className="swipe-actions" id={actionsId}>
                <button className="swipe-archive" type="button">Archive</button>
                <button className="swipe-delete" type="button">Delete</button>
              </div>
            </li>
          );
        })}
      </ul>
      {helpText ? <p className="help">{helpText}</p> : null}
      <p className="status" data-empty={status ? "false" : "true"} role="status">
        {status}
      </p>
      <button className="again" hidden={removed === 0} onClick={restore} ref={restoreRef} type="button">
        Bring them back
      </button>
    </section>
  );
}
