"use client";

import { useEffect, useRef, useState } from "react";
import "./paper-crumple.css";

export type CrumpleNote = {
  id: string;
  tag: string;
  text: string;
  tone?: "yellow" | "mint";
};

type CrumpleApi = {
  discard: () => void;
  restore: () => void;
  readonly state: string;
};

type CrumpleElement = HTMLElement & { crumple?: CrumpleApi };

const T = 1500;
const PTS = 20;
const BALL_SVG =
  '<svg viewBox="0 0 60 60"><path fill="currentColor" d="M30 3l9 4 9-1 5 9 4 8-2 9 3 9-7 7-6 8-10-1-8 3-8-5-9-3-2-10-3-8 3-9 2-9 8-4z"/>' +
  '<path fill="rgb(0 0 0 / .16)" d="M30 30l27-7-2 9 3 9-7 7-6 8-10-1-8 3z"/><path fill="rgb(0 0 0 / .1)" d="M30 30l-3 26-8-5-9-3-2-10-3-8z"/>' +
  '<path fill="rgb(255 255 255 / .35)" d="M30 3l9 4-9 23-17-18 8-4z"/><path fill="rgb(255 255 255 / .18)" d="M30 30l18-24 5 9 4 8z"/>' +
  '<path fill="none" stroke="rgb(0 0 0 / .25)" stroke-width="1.2" d="M30 30L13 12M30 30l9-23M30 30l27-7M30 30l3 27M30 30L6 42M21 18l-9 10M42 42l7-14"/></svg>';

function rnd(seed: number) {
  return function next() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function setup(note: CrumpleElement, idx: number) {
  const board = note.closest(".crumple-board") as HTMLElement;
  const bin = board.querySelector(".crumple-bin") as HTMLElement;
  const creases = note.querySelector(".crumple-creases") as HTMLElement | null;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const r = rnd(idx * 977 + 31);
  const rect: string[] = [];
  const mid: string[] = [];
  const ball: string[] = [];

  for (let i = 0; i < PTS; i += 1) {
    const t = (i / PTS) * 4;
    const side = Math.floor(t);
    const f = t - side;
    let x = 0;
    let y = 0;
    if (side === 0) { x = f * 100; y = 0; }
    else if (side === 1) { x = 100; y = f * 100; }
    else if (side === 2) { x = 100 - f * 100; y = 100; }
    else { x = 0; y = 100 - f * 100; }
    rect.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
    const a = Math.atan2(y - 50, x - 50);
    const rad = 30 + r() * 16;
    const bx = 50 + Math.cos(a) * rad;
    const by = 50 + Math.sin(a) * rad;
    ball.push(`${bx.toFixed(1)}% ${by.toFixed(1)}%`);
    const k = 0.45 + r() * 0.2;
    mid.push(`${(x + (bx - x) * k + (r() - 0.5) * 8).toFixed(1)}% ${(y + (by - y) * k + (r() - 0.5) * 8).toFixed(1)}%`);
  }

  const poly = (points: string[]) => `polygon(${points.join(", ")})`;
  let state = "here";
  let anims: Animation[] = [];
  let el: HTMLElement | null = null;
  const turn = r() > 0.5 ? 1 : -1;
  const fire = (name: string) => note.dispatchEvent(new CustomEvent(name, { bubbles: true }));
  const reducedHere = () => reduce.matches && !board.closest("[data-preview-item]");

  function bump() {
    bin.animate([
      { transform: "none" },
      { transform: `translateY(2px) rotate(${-2 * turn}deg)` },
      { transform: `rotate(${turn}deg)` },
      { transform: "none" },
    ], { duration: 380, easing: "ease-out" }).id = "bin";
  }

  function discard() {
    if (state !== "here") return;
    if (reducedHere() || !note.animate) {
      note.classList.add("is-gone");
      state = "gone";
      fire("discarded");
      return;
    }
    state = "going";
    const b = board.getBoundingClientRect();
    const bl = board.clientLeft;
    const bt = board.clientTop;
    const n = note.getBoundingClientRect();
    const bn = bin.getBoundingClientRect();
    const size = parseFloat(getComputedStyle(board).getPropertyValue("--crumple-ball")) || 56;
    const s = (size / Math.max(n.width, n.height)) * 1.35;
    const opts: KeyframeAnimationOptions = { duration: T, easing: "linear", fill: "forwards" };
    anims = [];
    anims.push(note.animate([
      { clipPath: poly(rect), transform: "none", opacity: 1 },
      { clipPath: poly(mid), transform: `scale(.78) rotate(${5 * turn}deg)`, offset: 0.2 },
      { clipPath: poly(ball), transform: `scale(${s}) rotate(${-28 * turn}deg)`, opacity: 1, offset: 0.4 },
      { clipPath: poly(ball), transform: `scale(${s}) rotate(${-28 * turn}deg)`, opacity: 0, offset: 0.45 },
      { clipPath: poly(ball), transform: `scale(${s}) rotate(${-28 * turn}deg)`, opacity: 0 },
    ], { ...opts, easing: "ease-in-out" }));
    anims[0].id = "crumple";
    if (creases) anims.push(creases.animate([{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 1 }], opts));

    el = document.createElement("span");
    el.className = "crumple-ball";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = BALL_SVG;
    el.style.color = getComputedStyle(note).backgroundColor;
    board.appendChild(el);

    const x0 = n.left + n.width / 2 - b.left - bl - size / 2;
    const y0 = n.top + n.height / 2 - b.top - bt - size / 2;
    const x1 = bn.left + bn.width / 2 - b.left - bl - size / 2;
    const y1 = bn.top - b.top - bt - size * 0.75;
    const peak = Math.min(y0, y1) - Math.max(60, Math.abs(x1 - x0) * 0.35);
    const h1 = y0 - peak;
    const h2 = y1 - peak;
    const tp = Math.sqrt(h1) / (Math.sqrt(h1) + Math.sqrt(h2));
    const g = (2 * h1) / (tp * tp);
    const keys: Keyframe[] = [
      { opacity: 0, transform: `translate(${x0}px,${y0}px) rotate(${-28 * turn}deg) scale(.9)` },
      { opacity: 0, transform: `translate(${x0}px,${y0}px) rotate(${-28 * turn}deg) scale(.9)`, offset: 0.38 },
      { opacity: 1, transform: `translate(${x0}px,${y0}px) rotate(${-28 * turn}deg) scale(1)`, offset: 0.44 },
    ];
    for (let k = 0; k <= 10; k += 1) {
      const u = k / 10;
      const y = y0 - g * tp * u + (g * u * u) / 2;
      keys.push({
        opacity: 1,
        transform: `translate(${(x0 + (x1 - x0) * u).toFixed(1)}px,${y.toFixed(1)}px) rotate(${(-28 + 320 * u) * turn}deg) scale(1)`,
        offset: 0.48 + 0.4 * u,
      });
    }
    keys.push({ opacity: 1, transform: `translate(${x1}px,${y1 + size * 0.4}px) rotate(${340 * turn}deg) scale(1)` });
    const fly = el.animate(keys, opts);
    fly.id = "throw";
    anims.push(fly);
    fly.onfinish = () => {
      if (state !== "going") return;
      state = "gone";
      note.classList.add("is-gone");
      bump();
      fire("discarded");
    };
  }

  function restore() {
    if (state !== "gone") return;
    note.classList.remove("is-gone");
    if (!anims.length) {
      state = "here";
      fire("restored");
      return;
    }
    state = "coming";
    bump();
    anims.forEach((animation) => {
      animation.playbackRate = 1.4;
      animation.reverse();
    });
    anims[anims.length - 1].onfinish = () => {
      anims.forEach((animation) => animation.cancel());
      anims = [];
      if (el) el.remove();
      el = null;
      state = "here";
      fire("restored");
    };
  }

  note.crumple = {
    discard,
    restore,
    get state() { return state; },
  };
}

const creasePath = "M0 34L38 52 100 22M18 100L44 54 70 100M38 52L60 0M44 54L100 70M0 78L30 60";

export function PaperCrumple({ notes }: { notes: CrumpleNote[] }) {
  const boardRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLButtonElement>(null);
  const thrownRef = useRef<CrumpleElement[]>([]);
  const [count, setCount] = useState(0);
  const [restoreHidden, setRestoreHidden] = useState(true);
  const [say, setSay] = useState(`${notes.length} notes on the board.`);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return undefined;
    const bin = board.querySelector(".crumple-bin") as HTMLElement;
    const restoreButton = restoreRef.current;
    const items = Array.from(board.querySelectorAll<CrumpleElement>(".crumple"));
    const cleanups: Array<() => void> = [];

    items.forEach((note, index) => {
      setup(note, index);
      const btn = note.querySelector<HTMLButtonElement>(".pc-x");
      const tally = () => {
        const left = items.length - thrownRef.current.length;
        setCount(thrownRef.current.length);
        setRestoreHidden(!thrownRef.current.length);
        return left;
      };
      const onClick = () => {
        if (note.crumple?.state !== "here") return;
        btn?.blur();
        setRestoreHidden(false);
        window.requestAnimationFrame(() => restoreButton?.focus());
        note.crumple.discard();
      };
      const onDiscarded = () => {
        if (!thrownRef.current.includes(note)) thrownRef.current.push(note);
        const left = tally();
        setSay(`Note in the bin. ${left} ${left === 1 ? "note" : "notes"} on the board.`);
      };
      const onRestored = () => {
        const left = tally();
        setSay(`Note restored. ${left} ${left === 1 ? "note" : "notes"} on the board.`);
        btn?.focus();
      };
      btn?.addEventListener("click", onClick);
      note.addEventListener("discarded", onDiscarded);
      note.addEventListener("restored", onRestored);
      cleanups.push(() => {
        btn?.removeEventListener("click", onClick);
        note.removeEventListener("discarded", onDiscarded);
        note.removeEventListener("restored", onRestored);
      });
    });

    const onRestore = () => {
      const note = thrownRef.current[thrownRef.current.length - 1];
      if (!note || note.crumple?.state !== "gone") return;
      thrownRef.current.pop();
      setCount(thrownRef.current.length);
      if (!thrownRef.current.length) setRestoreHidden(true);
      note.crumple.restore();
    };
    restoreButton?.addEventListener("click", onRestore);
    cleanups.push(() => restoreButton?.removeEventListener("click", onRestore));

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      for (const note of items) {
        note.classList.remove("is-gone");
        delete note.crumple;
      }
      for (const ball of Array.from(board.querySelectorAll(".crumple-ball"))) ball.remove();
      for (const animation of bin.getAnimations()) animation.cancel();
      thrownRef.current = [];
    };
  }, [notes.length]);

  return (
    <section className="paper-crumple pc" aria-labelledby="pc-h">
      <header className="pc-head">
        <p className="pc-kicker">Kitchen board</p>
        <h1 id="pc-h">Requests for this week</h1>
      </header>
      <div className="crumple-board pc-board" ref={boardRef}>
        <ul className="pc-notes">
          {notes.map((note) => (
            <li key={note.id}>
              <article className={`crumple pc-note pc-${note.tone ?? "yellow"}`} aria-labelledby={`note-${note.id}`}>
                <p className="pc-tag">{note.tag}</p>
                <p className="pc-text" id={`note-${note.id}`}>{note.text}</p>
                <button className="pc-x" type="button" aria-label={`Discard note: ${note.text}`}>Discard</button>
                <svg className="crumple-creases" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d={creasePath} />
                </svg>
              </article>
            </li>
          ))}
        </ul>
        <div className="pc-foot">
          <p className="pc-say" role="status">{say}</p>
          <button className="pc-restore" type="button" ref={restoreRef} hidden={restoreHidden}>Restore</button>
          <div className="crumple-bin pc-bin" aria-hidden="true">
            <span className="pc-rim" />
            <span className="pc-count num">{count}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PaperCrumple;
