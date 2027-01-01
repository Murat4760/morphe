"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

import "./style.css";

export type HingedAnswer = {
  question: ReactNode;
  answer: ReactNode;
};

type HingedAnswerFlapsProps = {
  items: HingedAnswer[];
  single?: boolean;
  defaultOpenIndex?: number | null;
  demoIndex?: number | null;
  className?: string;
};

type HingeApi = { set: (next: boolean) => void; btn: HTMLButtonElement };
type HingeInstance = HingeApi & { destroy: () => void };
type HingeElement = HTMLDivElement & { hinge?: HingeApi };
type HingeListElement = HTMLDivElement & { _hinges?: HingeApi[] };

const RAD = Math.PI / 180;
const OPEN = { w: 13, z: 0.5 };
const CLOSE = { w: 20, z: 1 };

export default function HingedAnswerFlaps({
  items,
  single = true,
  defaultOpenIndex = 0,
  demoIndex,
  className = "",
}: HingedAnswerFlapsProps) {
  const reactId = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const listRef = useRef<HingeListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stillStandalone = () => reduce.matches && !list.closest("[data-preview-item]");

    function createHinge(item: HingeElement, host: HingeListElement): HingeInstance | null {
      const btn = item.querySelector<HTMLButtonElement>(".hinge-q");
      const regionId = btn?.getAttribute("aria-controls");
      const region = regionId ? document.getElementById(regionId) : null;
      const flap = region?.querySelector<HTMLElement>(".hinge-flap");
      if (!btn || !region || !flap) return null;
      const button = btn;
      const panel = region;
      const flapElement = flap;

      let open = !item.hasAttribute("data-closed");
      let angle = open ? 0 : 90;
      let velocity = 0;
      let target = angle;
      let spring = OPEN;
      let raf = 0;
      let last = 0;
      let height = 0;

      function paint() {
        item.style.setProperty("--hinge", `${angle.toFixed(2)}deg`);
        if (raf) panel.style.height = `${(height * Math.cos(Math.max(0, Math.min(90, angle)) * RAD)).toFixed(1)}px`;
      }

      function settle() {
        raf = 0;
        last = 0;
        velocity = 0;
        angle = target;
        item.classList.remove("is-moving");
        panel.style.height = "";
        if (!open) panel.hidden = true;
        paint();
      }

      function frame(time: number) {
        const dt = Math.min(0.032, last ? (time - last) / 1000 : 1 / 60);
        last = time;
        const stiffness = spring.w * spring.w;
        const damping = 2 * spring.z * spring.w;
        const step = dt / 4;
        for (let i = 0; i < 4; i += 1) {
          velocity += (-stiffness * (angle - target) - damping * velocity) * step;
          angle += velocity * step;
        }
        if (Math.abs(angle - target) < 0.05 && Math.abs(velocity) < 0.5) {
          settle();
          return;
        }
        paint();
        raf = requestAnimationFrame(frame);
      }

      function set(next: boolean) {
        if (next === open) return;
        open = next;
        button.setAttribute("aria-expanded", String(open));
        item.dispatchEvent(new CustomEvent(open ? "hingeopen" : "hingeclose", { bubbles: true }));
        if (open) panel.hidden = false;
        target = open ? 0 : 90;
        spring = open ? OPEN : CLOSE;
        if (stillStandalone()) {
          cancelAnimationFrame(raf);
          raf = 0;
          settle();
          return;
        }
        const style = getComputedStyle(flapElement);
        height = flapElement.offsetHeight + parseFloat(style.marginTop) + parseFloat(style.marginBottom);
        item.classList.add("is-moving");
        if (!raf) {
          raf = requestAnimationFrame(frame);
          paint();
        }
      }

      let api: HingeApi;
      const onClick = () => {
        if (!open && host.hasAttribute("data-single")) {
          host._hinges?.forEach((other) => {
            if (other !== api) other.set(false);
          });
        }
        set(!open);
      };

      button.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
      paint();
      button.addEventListener("click", onClick);
      api = { set, btn: button };
      item.hinge = api;

      return {
        ...api,
        destroy: () => {
          cancelAnimationFrame(raf);
          button.removeEventListener("click", onClick);
          panel.style.height = "";
          item.classList.remove("is-moving");
          item.style.removeProperty("--hinge");
          delete item.hinge;
        },
      };
    }

    const instances = Array.from(list.querySelectorAll<HingeElement>(":scope > .hinge"))
      .map((item) => createHinge(item, list))
      .filter((instance): instance is HingeInstance => instance !== null);
    list._hinges = instances.map(({ set, btn }) => ({ set, btn }));

    const onKeyDown = (event: KeyboardEvent) => {
      const buttons = list._hinges?.map((hinge) => hinge.btn) ?? [];
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      if (index < 0 || !buttons.length) return;
      const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: buttons.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      buttons[(next + buttons.length) % buttons.length]?.focus();
    };

    list.addEventListener("keydown", onKeyDown);
    return () => {
      list.removeEventListener("keydown", onKeyDown);
      for (const instance of instances) instance.destroy();
      delete list._hinges;
    };
  }, [items.length]);

  useEffect(() => {
    if (demoIndex === undefined) return;
    const hinges = listRef.current?._hinges;
    if (!hinges) return;
    if (demoIndex === null) {
      for (const hinge of hinges) hinge.set(false);
      return;
    }
    if (listRef.current?.hasAttribute("data-single")) {
      hinges.forEach((hinge, index) => hinge.set(index === demoIndex));
      return;
    }
    hinges[demoIndex]?.set(true);
  }, [demoIndex]);

  return (
    <div ref={listRef} className={`hinge-list js ${className}`.trim()} data-single={single ? "" : undefined}>
      {items.map((entry, index) => {
        const questionId = `${reactId}-q${index + 1}`;
        const answerId = `${reactId}-a${index + 1}`;
        const startsClosed = index !== defaultOpenIndex;
        return (
          <div className="hinge" data-closed={startsClosed ? "" : undefined} key={questionId}>
            <h3 className="hinge-h">
              <button className="hinge-q" id={questionId} aria-expanded="true" aria-controls={answerId} type="button">
                {entry.question}<span className="hinge-mark" aria-hidden="true" />
              </button>
            </h3>
            <div className="hinge-a" id={answerId} role="region" aria-labelledby={questionId}>
              <div className="hinge-flap"><p>{entry.answer}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
