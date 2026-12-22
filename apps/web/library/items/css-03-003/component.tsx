"use client";

import { useEffect, useId, useRef, type SVGProps } from "react";

import "./light-open-sign.css";

type Flicker = {
  dur: number;
  delay: number;
  k: Array<[number, number]>;
};

type NeonControl = {
  setTime: (time: string | number) => void;
  isOpen: () => boolean;
  strike: () => void;
  destroy: () => void;
};

type NeonSvg = SVGSVGElement & {
  _neon?: boolean;
  neon?: NeonControl;
};

// [offset, brightness]; each value holds until the next offset, like a tube that is on, off or half lit
const FLICKER: Record<string, Flicker> = {
  quick: { dur: 760, delay: 0, k: [[0, 0], [0.06, 1], [0.11, 0], [0.2, 0], [0.24, 0.85], [0.29, 0.3], [0.33, 1], [1, 1]] },
  stutter: { dur: 1560, delay: 120, k: [[0, 0], [0.04, 0.9], [0.07, 0], [0.12, 0], [0.14, 0.7], [0.17, 0.2], [0.2, 0.95], [0.23, 0], [0.47, 0], [0.49, 0.6], [0.51, 0.25], [0.54, 1], [0.57, 0.82], [0.61, 1], [1, 1]] },
  weak: { dur: 2000, delay: 120, k: [[0, 0], [0.04, 0.5], [0.06, 0], [0.4, 0], [0.42, 0.4], [0.45, 0], [0.58, 0], [0.6, 0.75], [0.63, 0.3], [0.66, 0.9], [0.7, 0.45], [0.72, 1], [0.8, 0.7], [0.82, 1], [1, 1]] },
};

const NS = "http://www.w3.org/2000/svg";
let uid = 0;

function minutes(value: string | number | undefined | null) {
  if (value === undefined || value === null || value === "") return 0;
  if (/^\d+$/.test(String(value))) return Number(value);
  const match = String(value).match(/(\d{1,2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : 0;
}

function spans(value: string | undefined) {
  return (value || "").trim().split(/\s+/).filter(Boolean).map((span) => {
    const parts = span.split("-");
    const start = minutes(parts[0]);
    let end = minutes(parts[1]);
    if (end <= start) end += 1440;
    return [start, end];
  });
}

function setupLightOpenSign(svg: NeonSvg) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const id = `neon-cast-${++uid}`;

  if (!svg._neon) {
    // One filter region over the whole sign, so the thrown light is never clipped to a letter's box.
    const viewBox = svg.viewBox?.baseVal?.width ? svg.viewBox.baseVal : { x: 0, y: 0, width: 400, height: 200 };
    const defs = document.createElementNS(NS, "defs");
    defs.innerHTML = `<filter id="${id}" filterUnits="userSpaceOnUse" x="${viewBox.x - 60}" y="${viewBox.y - 60}" width="${viewBox.width + 120}" height="${viewBox.height + 120}"><feGaussianBlur stdDeviation="7"/></filter>`;
    svg.insertBefore(defs, svg.firstChild);

    for (const g of Array.from(svg.querySelectorAll<SVGGElement>(".neon-circuit"))) {
      const paths = Array.from(g.querySelectorAll("path"));
      const layer = (className: string) => {
        const copy = document.createElementNS(NS, "g");
        copy.setAttribute("class", className);
        for (const path of paths) copy.appendChild(path.cloneNode());
        return copy;
      };
      const glass = layer("neon-glass");
      const on = document.createElementNS(NS, "g");
      on.setAttribute("class", "neon-on");
      const cast = layer("neon-cast");
      cast.setAttribute("filter", `url(#${id})`);
      on.appendChild(cast);
      on.appendChild(layer("neon-color"));
      on.appendChild(layer("neon-core"));
      for (const path of paths) path.remove();
      g.appendChild(glass);
      g.appendChild(layer("neon-shine"));
      g.appendChild(on);
    }
    svg._neon = true;
  }

  const circuits = Array.from(svg.querySelectorAll<SVGGElement>(".neon-circuit")).map((g) => ({
    on: g.querySelector(":scope > .neon-on") as SVGGElement,
    f: FLICKER[g.getAttribute("data-flicker") || "stutter"] || FLICKER.stutter,
  }));
  const hours = spans(svg.dataset.hours);
  let now = minutes(svg.dataset.time);
  let open: boolean | null = null;
  let seen = false;
  let pending = false;
  let observer: IntersectionObserver | null = null;

  const isOpen = (time: number) =>
    hours.some((hour) => (time >= hour[0] && time < hour[1]) || (time + 1440 >= hour[0] && time + 1440 < hour[1]));

  const strike = () => {
    svg.classList.add("is-lit");
    if (reduce.matches && !svg.closest("[data-preview-item]")) return;
    for (const circuit of circuits) {
      for (const animation of circuit.on.getAnimations()) animation.cancel();
      circuit.on.animate(
        circuit.f.k.map((key) => ({ offset: key[0], opacity: key[1], easing: "steps(1, end)" })),
        { duration: circuit.f.dur, delay: circuit.f.delay, fill: "backwards" },
      );
    }
  };

  const update = (fire: boolean) => {
    const nextOpen = isOpen(now);
    if (nextOpen === open) return;
    open = nextOpen;
    if (!nextOpen) {
      pending = false;
      svg.classList.remove("is-lit");
      for (const circuit of circuits) {
        for (const animation of circuit.on.getAnimations()) animation.cancel();
      }
    } else if (seen) {
      strike();
    } else {
      pending = true;
    }
    if (fire) svg.dispatchEvent(new CustomEvent("neon", { detail: { open, time: now } }));
  };

  const control: NeonControl = {
    setTime(time) {
      now = ((minutes(time) % 1440) + 1440) % 1440;
      svg.dataset.time = String(now);
      update(true);
    },
    isOpen: () => Boolean(open),
    strike: () => {
      if (open) strike();
    },
    destroy() {
      observer?.disconnect();
      for (const circuit of circuits) {
        for (const animation of circuit.on.getAnimations()) animation.cancel();
      }
    },
  };

  svg.neon = control;
  update(false);

  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        seen = true;
        observer?.disconnect();
        if (pending) {
          pending = false;
          strike();
        }
      }
    }, { threshold: 0.4 });
    observer.observe(svg);
  } else {
    seen = true;
    if (pending) strike();
  }

  return control;
}

export interface LightOpenSignProps extends SVGProps<SVGSVGElement> {
  /** Open spans, "HH:MM-HH:MM", space separated; a span may run past midnight. */
  hours?: string;
  /** The shop clock shown by the sign, "HH:MM" or minutes since midnight. */
  time?: string | number;
  /** Accessible name for the sign. */
  title?: string;
}

export default function LightOpenSign({
  hours = "11:30-15:00 17:30-23:45",
  time = "19:40",
  title = "Neon sign that reads OPEN",
  className,
  ...props
}: LightOpenSignProps) {
  const svgRef = useRef<NeonSvg>(null);
  const titleId = useId();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const control = setupLightOpenSign(svg);
    return () => control.destroy();
  }, []);

  useEffect(() => {
    svgRef.current?.neon?.setTime(time);
  }, [time]);

  return (
    <svg
      aria-labelledby={titleId}
      className={className ? `neon-sign ${className}` : "neon-sign"}
      data-hours={hours}
      data-time={String(time)}
      ref={svgRef}
      role="img"
      viewBox="0 0 320 150"
      {...props}
    >
      <title id={titleId}>{title}</title>
      <rect className="board" x="-14" y="-14" width="348" height="178" rx="10" />
      <g className="stand"><circle cx="60" cy="10" r="3" /><circle cx="260" cy="10" r="3" /><circle cx="60" cy="140" r="3" /><circle cx="260" cy="140" r="3" /></g>
      <g className="neon-circuit is-blue" data-flicker="quick">
        <path d="M150 140 H34 A24 24 0 0 1 10 116 V34 A24 24 0 0 1 34 10 H286 A24 24 0 0 1 310 34 V116 A24 24 0 0 1 286 140 H170" />
      </g>
      <g transform="translate(6 0)">
        <g className="neon-circuit" data-flicker="stutter">
          <path d="M66 42.3 A25 33 0 1 0 74 42.3" />
          <path d="M114 108 V42 H136 A17 17 0 0 1 136 76 H114" />
          <path d="M200 42 H166 V108 H200 M166 75 H194" />
        </g>
        <g className="neon-circuit" data-flicker="weak">
          <path d="M224 108 V42 L262 108 V42" />
        </g>
      </g>
      <g className="electrode"><rect x="146" y="136.5" width="7" height="7" rx="2" /><rect x="167" y="136.5" width="7" height="7" rx="2" /></g>
    </svg>
  );
}
