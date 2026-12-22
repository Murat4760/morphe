"use client";

import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";
import "./shape-transition.css";

export interface ShapeTransitionProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

function finished(el: Element) {
  const runs = el.getAnimations({ subtree: true });
  return Promise.all(runs.map((animation) => animation.finished)).catch(() => undefined);
}

export default function ShapeTransition({ children, id, className = "", ...props }: ShapeTransitionProps) {
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stack = stackRef.current;
    if (!stack) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const previewMotion = Boolean(stack.closest("[data-preview-item]"));
    stack.classList.toggle("shape-motion-ok", previewMotion);

    const cover = stack.querySelector<HTMLElement>(".shape-cover");
    const views = Array.from(stack.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement && child !== cover,
    );
    if (!views.length) return undefined;

    let index = Math.max(0, views.findIndex((view) => view.classList.contains("is-current")));
    let busy = false;
    views.forEach((view, viewIndex) => {
      view.classList.toggle("is-current", viewIndex === index);
      view.inert = viewIndex !== index;
    });

    const swap = () => {
      const next = (index + 1) % views.length;
      views[index].classList.remove("is-current");
      views[index].inert = true;
      views[next].classList.add("is-current");
      views[next].inert = false;
      index = next;
      stack.dispatchEvent(new CustomEvent("shapechange", { detail: { index } }));
    };

    const go = (shape: string | null) => {
      if (busy) return;
      if ((reduce.matches && !previewMotion) || !cover) {
        swap();
        return;
      }
      busy = true;
      cover.className = `shape-cover shape-${shape ?? "sweep"} is-covering`;
      finished(cover)
        .then(() => {
          swap();
          cover.classList.replace("is-covering", "is-uncovering");
          return finished(cover);
        })
        .then(() => {
          cover.className = "shape-cover";
          busy = false;
        });
    };

    const buttons = Array.from(
      document.querySelectorAll<HTMLElement>(`[data-shape-go][aria-controls="${stack.id}"]`),
    );
    const listeners = buttons.map((button) => {
      const listener = () => go(button.getAttribute("data-shape-go"));
      button.addEventListener("click", listener);
      return { button, listener };
    });

    return () => {
      listeners.forEach(({ button, listener }) => button.removeEventListener("click", listener));
      stack.classList.remove("shape-motion-ok");
    };
  }, [id]);

  return (
    <div ref={stackRef} id={id} className={`shape-stack ${className}`} data-shape aria-live="polite" {...props}>
      {children}
      <div className="shape-cover" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  );
}
