"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import "./style.css";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface TileImageAssemblyProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  cols?: number;
  rows?: number;
}

type AssemblableFigure = HTMLElement & {
  assemble?: () => void;
  _assemble?: boolean;
};

function rand(seed: number) {
  return function next() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function timeInMilliseconds(rawValue: string, fallback: number) {
  const value = rawValue.trim().toLowerCase();
  const parsed = parseFloat(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  if (value.endsWith("ms")) return parsed;
  if (value.endsWith("s")) return parsed * 1000;
  return parsed;
}

export function TileImageAssembly({
  src,
  alt,
  width,
  height,
  cols = 8,
  rows = 5,
}: TileImageAssemblyProps) {
  const figureRef = useRef<AssemblableFigure>(null);
  const [enhanced, setEnhanced] = useState(false);

  useIsomorphicLayoutEffect(() => {
    setEnhanced(true);
    const fig = figureRef.current;
    const img = fig?.querySelector("img");
    if (!fig || !img || fig._assemble) return undefined;
    fig._assemble = true;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let layer: HTMLDivElement | null = null;
    let running: Animation[] = [];
    let observer: IntersectionObserver | null = null;
    let seen = false;

    function clear() {
      running.forEach((animation) => animation.cancel());
      running = [];
      if (layer) layer.remove();
      layer = null;
    }

    function play() {
      if (!fig || !img) return;
      clear();
      const reducedStandalone = reduce.matches && !fig.closest("[data-preview-item]");
      if (reducedStandalone || !img.animate) {
        fig.classList.add("ia-done");
        return;
      }
      fig.classList.remove("ia-done");
      const ease = getComputedStyle(document.documentElement).getPropertyValue("--ease-spring").trim() || "ease-out";
      const turn = timeInMilliseconds(getComputedStyle(fig).getPropertyValue("--ia-turn"), 760);
      const sweep = timeInMilliseconds(getComputedStyle(fig).getPropertyValue("--ia-sweep"), 1300);
      const imageSrc = img.currentSrc || img.src;
      const nextRandom = rand(7);
      layer = document.createElement("div");
      layer.className = "ia-tiles";
      layer.setAttribute("aria-hidden", "true");
      layer.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
      layer.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
      let last: Animation | null = null;
      let lastEnd = 0;

      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          const tile = document.createElement("span");
          tile.className = "ia-tile";
          tile.style.backgroundImage = `url("${imageSrc.replace(/"/g, "%22")}")`;
          tile.style.backgroundSize = `${cols * 100}% ${rows * 100}%`;
          tile.style.backgroundPosition = `${cols > 1 ? (x / (cols - 1)) * 100 : 0}% ${rows > 1 ? (y / (rows - 1)) * 100 : 0}%`;
          layer.appendChild(tile);

          const cx = (x + 0.5) / cols - 0.5;
          const cy = (y + 0.5) / rows - 0.5;
          const dx = cx * 70 + (nextRandom() - 0.5) * 30;
          const dy = cy * 70 + (nextRandom() - 0.5) * 30;
          const rx = (nextRandom() - 0.5) * 70;
          const ry = (nextRandom() - 0.5) * 70;
          const order = (x / Math.max(1, cols - 1) + y / Math.max(1, rows - 1)) / 2;
          const delay = order * sweep + nextRandom() * 160;
          const animation = tile.animate(
            [
              {
                transform: `translate3d(${dx.toFixed(1)}%,${dy.toFixed(1)}%,160px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(.7)`,
                opacity: 0,
                filter: "brightness(1.5)",
              },
              { opacity: 1, offset: 0.25 },
              {
                transform: "translate3d(0,0,0) rotateX(0deg) rotateY(0deg) scale(1)",
                opacity: 1,
                filter: "brightness(1)",
              },
            ],
            { duration: turn, delay, easing: ease, fill: "both" },
          );
          running.push(animation);
          if (delay + turn > lastEnd) {
            lastEnd = delay + turn;
            last = animation;
          }
        }
      }

      fig.appendChild(layer);
      if (!last) {
        fig.classList.add("ia-done");
        fig.dispatchEvent(new CustomEvent("assembled"));
        return;
      }

      const mine = layer;
      last.finished.then(
        () => {
          if (layer !== mine) return;
          fig.classList.add("ia-done");
          const fade = mine.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 240,
            easing: "linear",
            fill: "forwards",
          });
          running.push(fade);
          fade.finished.then(
            () => {
              if (layer === mine) clear();
            },
            () => {},
          );
          fig.dispatchEvent(new CustomEvent("assembled"));
        },
        () => {},
      );
    }

    function assemble() {
      if (!img) return;
      if (img.complete && img.naturalWidth) play();
      else img.addEventListener("load", play, { once: true });
    }

    function start() {
      if (seen) return;
      seen = true;
      assemble();
    }

    fig.assemble = assemble;
    if (!("IntersectionObserver" in window)) {
      start();
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            observer?.disconnect();
            start();
          }
        },
        { threshold: 0.3 },
      );
      observer.observe(fig);
    }

    return () => {
      observer?.disconnect();
      img.removeEventListener("load", play);
      clear();
      if (fig.assemble === assemble) delete fig.assemble;
      fig._assemble = false;
    };
  }, [cols, rows, src]);

  return (
    <div className={enhanced ? "js" : undefined}>
      <figure className="image-assemble" data-cols={cols} data-rows={rows} ref={figureRef}>
        <img src={src} alt={alt} width={width} height={height} />
      </figure>
    </div>
  );
}

export default TileImageAssembly;
