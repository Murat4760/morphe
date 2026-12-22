"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import "./sticky-story.css";

export type StoryStep = { title: string; body: string };

export interface StickyStoryProps {
  steps: StoryStep[];
  renderMedia: (active: number) => ReactNode;
  scrollContainer?: RefObject<HTMLElement | null>;
  header?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const clamp = (value: number, min = 0, max = 1) =>
  value < min ? min : value > max ? max : value;

function findScrollParent(el: HTMLElement): HTMLElement | null {
  let parent = el.parentElement;
  while (parent && parent !== document.body && parent !== document.documentElement) {
    const overflowY = getComputedStyle(parent).overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") &&
      parent.scrollHeight > parent.clientHeight + 1
    ) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return null;
}

export function StickyStory({
  steps,
  renderMedia,
  scrollContainer,
  header,
  className,
  style,
}: StickyStoryProps) {
  const root = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const stepEls = useRef<(HTMLElement | null)[]>([]);
  const fill = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = root.current;
    const md = media.current;
    if (!el || !md) return undefined;
    const sc = scrollContainer?.current ?? findScrollParent(el);
    const target: HTMLElement | Window = sc ?? window;
    let raf = 0;
    let current = -1;
    let visible = true;

    const frame = () => {
      raf = 0;
      const viewportHeight = sc ? sc.clientHeight : window.innerHeight;
      const top = sc ? sc.getBoundingClientRect().top : 0;
      const line = top + viewportHeight * 0.55;
      const rects = stepEls.current.map((step) =>
        step ? step.getBoundingClientRect() : null,
      );
      let nextActive = 0;
      for (let index = 0; index < rects.length; index += 1) {
        const rect = rects[index];
        if (!rect) continue;
        const middle = rect.top + rect.height / 2;
        if (middle < line) nextActive = index;
      }
      const first = rects[0];
      const last = rects[rects.length - 1];
      let progress = 0;
      if (first && last) {
        const start = first.top + first.height / 2;
        const end = last.top + last.height / 2;
        progress = clamp((line - start) / (end - start || 1));
      }
      md.style.setProperty("--fd-sst-p", progress.toFixed(4));
      md.style.setProperty(
        "--fd-sst-k",
        (progress * (steps.length - 1)).toFixed(4),
      );
      if (fill.current) {
        fill.current.style.transform = `scaleY(${progress.toFixed(4)})`;
      }
      if (nextActive !== current) {
        current = nextActive;
        setActive(nextActive);
      }
    };

    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) kick();
      },
      { root: sc ?? null },
    );
    observer.observe(el);
    frame();
    target.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      observer.disconnect();
      target.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [scrollContainer, steps.length]);

  return (
    <section
      className={`fd-sst${className ? ` ${className}` : ""}`}
      ref={root}
      style={style}
    >
      {header}
      <div className="fd-sst-grid">
        <div className="fd-sst-pin">
          <div className="fd-sst-media" data-active={active} ref={media}>
            {renderMedia(active)}
          </div>
          <ol aria-hidden="true" className="fd-sst-dots">
            {steps.map((step, index) => (
              <li
                className="fd-sst-dot"
                data-on={index === active ? "" : undefined}
                key={step.title}
              >
                <span className="fd-sst-dot-n">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="fd-sst-text">
          <span aria-hidden="true" className="fd-sst-rail">
            <span className="fd-sst-fill" ref={fill} />
          </span>
          {steps.map((step, index) => (
            <article
              aria-current={index === active ? "step" : undefined}
              className="fd-sst-step"
              data-on={index === active ? "" : undefined}
              key={step.title}
              ref={(node) => {
                stepEls.current[index] = node;
              }}
            >
              <span aria-hidden="true" className="fd-sst-knot" />
              <p className="fd-sst-step-count">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="fd-sst-title">{step.title}</h3>
              <p className="fd-sst-body">{step.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default StickyStory;
