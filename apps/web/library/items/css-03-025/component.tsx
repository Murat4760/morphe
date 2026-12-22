"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

import "./blinds.css";

/*
 * React port of the motion-patterns blinds entry. The markup keeps the upstream classes and
 * structure: a .blinds-stack of views plus a .blinds-cover, then the controls row with
 * data-blinds-go buttons and the upright toggle. The imperative classList flow of blinds.js
 * becomes state (current index, incoming view, cover phase, upright); flushSync makes each
 * phase render before its animations are awaited, mirroring the upstream synchronous order.
 */

export type BlindsTransitionProps = {
  /**
   * The views. Each child is one slide; figures with figcaptions match the upstream markup.
   * Every child receives className and inert props, so a composite child must spread them
   * onto its root element the way plain host elements do automatically.
   */
  children: ReactNode;
  /** Heading text in the controls row. */
  title?: ReactNode;
  /** Labels for the two transition buttons and the upright toggle. */
  openLabel?: string;
  turnLabel?: string;
  uprightLabel?: string;
  /** Start with upright slats. */
  defaultUpright?: boolean;
  /** Called with the new index after every view change. */
  onViewChange?: (index: number) => void;
};

function finished(el: Element | null): Promise<void> {
  if (!el) return Promise.resolve();
  const runs = el.getAnimations({ subtree: true });
  if (!runs.length) return Promise.resolve();
  return Promise.all(runs.map((a) => a.finished)).then(
    () => undefined,
    () => undefined,
  );
}

function reducedNow() {
  // Inside a library preview the demo only mounts after an explicit Play, so motion is
  // opted into there; everywhere else the media query decides.
  if (document.querySelector("[data-preview-item]")) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function BlindsTransition({
  children,
  title,
  openLabel = "Slats open",
  turnLabel = "Slats turn",
  uprightLabel = "Upright slats",
  defaultUpright = false,
  onViewChange,
}: BlindsTransitionProps) {
  const views = Children.toArray(children).filter(isValidElement) as ReactElement<{
    className?: string;
    inert?: boolean;
  }>[];
  const stackRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const [index, setIndex] = useState(0);
  const [incoming, setIncoming] = useState<number | null>(null);
  const [coverPhase, setCoverPhase] = useState<"idle" | "closing" | "opening">("idle");
  const [upright, setUpright] = useState(defaultUpright);
  const [slatCount, setSlatCount] = useState(8);
  const stackId = useId();

  // The cover holds as many slats as the stylesheet's --blinds-n, read once after mount,
  // exactly as blinds.js does.
  useEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;
    const n = parseInt(getComputedStyle(stack).getPropertyValue("--blinds-n"), 10);
    if (Number.isFinite(n) && n > 0) setSlatCount(n);
  }, []);

  const count = views.length;
  const indexRef = useRef(0);

  // One step forward, with the upstream side effects: the callback and the DOM event.
  const advance = () => {
    const next = (indexRef.current + 1) % count;
    indexRef.current = next;
    onViewChange?.(next);
    // Kept from upstream: the stack fires "blindschange" with the new index.
    stackRef.current?.dispatchEvent(new CustomEvent("blindschange", { detail: { index: next } }));
    return next;
  };

  const go = async (kind: string) => {
    if (busyRef.current || count < 2) return;
    if (reducedNow()) {
      setIndex(advance());
      return;
    }
    busyRef.current = true;
    try {
      if (kind === "turn") {
        flushSync(() => setCoverPhase("closing"));
        await finished(coverRef.current);
        const next = advance();
        flushSync(() => {
          setIndex(next);
          setCoverPhase("opening");
        });
        await finished(coverRef.current);
        setCoverPhase("idle");
      } else {
        const next = (indexRef.current + 1) % count;
        flushSync(() => setIncoming(next));
        const target = stackRef.current?.children[next];
        await finished(target ?? null);
        advance();
        flushSync(() => {
          setIndex(next);
          setIncoming(null);
        });
      }
    } finally {
      busyRef.current = false;
    }
  };

  return (
    <div className="blinds">
      <div
        className={`blinds-stack${upright ? " blinds-v" : ""}`}
        data-blinds=""
        aria-live="polite"
        id={stackId}
        ref={stackRef}
      >
        {views.map((view, n) =>
          cloneElement(view, {
            key: view.key ?? n,
            className: [
              view.props.className ?? "",
              n === index ? "is-current" : "",
              n === incoming ? "blinds-in blinds-open" : "",
            ]
              .filter(Boolean)
              .join(" "),
            inert: n !== index,
          }),
        )}
        <div
          className={`blinds-cover${
            coverPhase === "closing" ? " is-closing" : coverPhase === "opening" ? " is-opening" : ""
          }`}
          aria-hidden="true"
          ref={coverRef}
        >
          {Array.from({ length: slatCount }, (_, k) => (
            <span key={k} style={{ "--blinds-i": k } as CSSProperties} />
          ))}
        </div>
      </div>
      <div className="blinds-bar">
        {title ? <h2>{title}</h2> : null}
        <div className="blinds-btns">
          <button
            type="button"
            data-blinds-go="open"
            aria-controls={stackId}
            onClick={() => void go("open")}
          >
            {openLabel}
          </button>
          <button
            type="button"
            data-blinds-go="turn"
            aria-controls={stackId}
            onClick={() => void go("turn")}
          >
            {turnLabel}
          </button>
        </div>
        <label className="blinds-switch">
          <input
            type="checkbox"
            data-blinds-v=""
            aria-controls={stackId}
            checked={upright}
            onChange={(event) => setUpright(event.target.checked)}
          />
          {uprightLabel}
        </label>
      </div>
    </div>
  );
}
