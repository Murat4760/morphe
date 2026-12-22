"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

import "./panel-shutter-menu.css";

export type ConcertinaLink = {
  href: string;
  label: string;
  meta?: string;
};

export type ConcertinaLinkStripProps = {
  links: readonly ConcertinaLink[];
  navLabel?: string;
  menuLabel?: string;
  closeLabel?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

type ShutterEngine = {
  set: (next: boolean) => void;
};

const RAD = Math.PI / 180;
const DROP = { w: 12, z: 0.48 };
const LIFT = { w: 26, z: 1 };
const LET_GO = 24;

export default function ConcertinaLinkStrip({
  links,
  navLabel = "Sections",
  menuLabel = "Menu",
  closeLabel = "Close",
  open,
  defaultOpen = false,
  onOpenChange,
  className,
}: ConcertinaLinkStripProps) {
  const id = useId();
  const navId = `${id}-nav`;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const engineRef = useRef<ShutterEngine | null>(null);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;

  const requestOpenChange = (next: boolean) => {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    const button = buttonRef.current;
    const nav = navRef.current;
    const list = listRef.current;
    if (!button || !nav || !list) return undefined;

    const buttonEl = button;
    const navEl = nav;
    const listEl = list;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const slats = Array.from(navEl.querySelectorAll<HTMLElement>(".shutter-slat"));
    let openState = buttonEl.getAttribute("aria-expanded") === "true";
    const parts = slats.map((el, index) => {
      const shut = index % 2 ? -90 : 90;
      return { el, shut, a: openState ? 0 : shut, v: 0, target: openState ? 0 : shut, live: openState };
    });
    let raf = 0;
    let last = 0;
    navEl.classList.add("is-shutter");

    function layout() {
      let y = 0;
      let z = 0;
      let previous = 0;
      for (let index = 0; index < parts.length; index += 1) {
        const part = parts[index];
        const height = part.el.offsetHeight;
        const style = part.el.style;
        style.setProperty("--y", `${y.toFixed(2)}px`);
        style.setProperty("--z", `${z.toFixed(2)}px`);
        style.setProperty("--slat-a", `${part.a.toFixed(2)}deg`);
        style.setProperty("--kink", `${Math.min(90, Math.abs(part.a - previous)).toFixed(2)}deg`);
        y += height * Math.cos(part.a * RAD);
        z += height * Math.sin(part.a * RAD);
        previous = part.a;
      }
      listEl.style.height = `${Math.max(0, y).toFixed(1)}px`;
    }

    function settled() {
      return parts.every(
        (part) => part.live === openState && Math.abs(part.a - part.target) < 0.05 && Math.abs(part.v) < 0.5,
      );
    }

    function frame(time: number) {
      const dt = Math.min(0.032, last ? (time - last) / 1000 : 1 / 60);
      last = time;
      const order = openState ? parts : parts.slice().reverse();
      for (let index = 0; index < order.length; index += 1) {
        const part = order[index];
        const before = order[index - 1];
        if (
          part.live !== openState &&
          (!before || (before.live === openState && Math.abs(before.a - before.target) < LET_GO))
        ) {
          part.live = openState;
          part.target = openState ? 0 : part.shut;
        }
      }
      for (const part of parts) {
        const spring = part.target === 0 ? DROP : LIFT;
        const stiffness = spring.w * spring.w;
        const damping = 2 * spring.z * spring.w;
        const step = dt / 4;
        for (let n = 0; n < 4; n += 1) {
          part.v += (-stiffness * (part.a - part.target) - damping * part.v) * step;
          part.a += part.v * step;
        }
      }
      layout();
      if (settled()) {
        raf = 0;
        last = 0;
        for (const part of parts) {
          part.a = part.target;
          part.v = 0;
        }
        layout();
        if (!openState) navEl.hidden = true;
        navEl.classList.remove("is-moving");
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    function set(next: boolean) {
      if (next === openState) return;
      openState = next;
      buttonEl.setAttribute("aria-expanded", String(openState));
      navEl.dispatchEvent(new CustomEvent(openState ? "shutteropen" : "shutterclose"));
      if (openState) navEl.hidden = false;
      if (reduce.matches) {
        cancelAnimationFrame(raf);
        raf = 0;
        for (const part of parts) {
          part.live = openState;
          part.target = openState ? 0 : part.shut;
          part.a = part.target;
          part.v = 0;
        }
        layout();
        if (!openState) navEl.hidden = true;
        return;
      }
      navEl.classList.add("is-moving");
      if (!raf) raf = requestAnimationFrame(frame);
    }

    const resizeObserver = new ResizeObserver(() => {
      if (!raf) layout();
    });
    resizeObserver.observe(nav);
    navEl.hidden = !openState;
    layout();
    engineRef.current = { set };

    return () => {
      engineRef.current = null;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      navEl.classList.remove("is-shutter", "is-moving");
      listEl.style.height = "";
      for (const part of parts) {
        part.el.style.removeProperty("--y");
        part.el.style.removeProperty("--z");
        part.el.style.removeProperty("--slat-a");
        part.el.style.removeProperty("--kink");
      }
    };
  }, [links]);

  useEffect(() => {
    engineRef.current?.set(isOpen);
  }, [isOpen]);

  return (
    <div className={cn("js concertina-link-strip", className)}>
      <button
        ref={buttonRef}
        className="shutter-toggle"
        type="button"
        aria-expanded={isOpen}
        aria-controls={navId}
        onClick={() => requestOpenChange(!isOpen)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && isOpen) requestOpenChange(false);
        }}
      >
        <span className="burger" aria-hidden="true" />
        <span className="toggle-text">{menuLabel}</span>
        <span className="toggle-text-open">{closeLabel}</span>
      </button>
      <nav
        ref={navRef}
        className="shutter"
        id={navId}
        aria-label={navLabel}
        onKeyDown={(event) => {
          if (event.key === "Escape" && isOpen) {
            requestOpenChange(false);
            buttonRef.current?.focus();
          }
        }}
      >
        <ul ref={listRef} className="shutter-list">
          {links.map((link) => (
            <li className="shutter-slat" key={`${link.href}-${link.label}`}>
              <a href={link.href}>
                <span className="s-name">{link.label}</span>
                {link.meta ? <span className="s-count">{link.meta}</span> : null}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
