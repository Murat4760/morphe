"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import "./paper-lantern-row.css";

export type PaperLantern = {
  id: string;
  words: string[];
};

type PaperLanternRowProps = {
  lanterns: PaperLantern[];
  autoDemo?: boolean;
  className?: string;
};

function useStandaloneReducedMotion(rootRef: React.RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const faceCount = 4;

export default function PaperLanternRow({ lanterns, autoDemo = false, className = "" }: PaperLanternRowProps) {
  const rootRef = useRef<HTMLElement>(null);
  const interruptedRef = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const swayRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [turns, setTurns] = useState<number[]>(() => lanterns.map(() => 0));

  const activate = useCallback((index: number, user = false) => {
    if (user) interruptedRef.current = true;
    setTurns((current) => current.map((turn, item) => (item === index ? turn + 1 : turn)));
    const sway = swayRefs.current[index];
    const standaloneReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      && !rootRef.current?.closest("[data-preview-item]");
    if (sway && !standaloneReduced) {
      sway.classList.remove("plr-is-swinging");
      void sway.offsetWidth;
      sway.classList.add("plr-is-swinging");
    }
  }, []);

  useEffect(() => {
    if (!autoDemo || reduced !== false || lanterns.length === 0) return undefined;
    const timers = [window.setTimeout(() => {
      if (!interruptedRef.current) activate(0);
    }, 460)];
    if (lanterns.length > 1) {
      timers.push(window.setTimeout(() => {
        if (!interruptedRef.current) activate(1);
      }, 1040));
    }
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [activate, autoDemo, lanterns.length, reduced]);

  const allWords = lanterns.flatMap((lantern) => lantern.words);

  return (
    <section ref={rootRef} className={`plr-root ${className}`} aria-label="Paper lantern menu words">
      <header className="plr-head">
        <h2 className="plr-title">Season words</h2>
        <p className="plr-hint">Point or tap a lantern</p>
      </header>
      <div className="plr-row" onKeyDown={() => { interruptedRef.current = true; }}>
        {lanterns.map((lantern, index) => {
          const turn = turns[index] ?? 0;
          const wordIndex = lantern.words.length ? turn % lantern.words.length : 0;
          const currentWord = lantern.words[wordIndex] ?? "empty";
          return (
            <button
              key={lantern.id}
              type="button"
              className="plr-lantern"
              aria-label={`Lantern ${index + 1}, current word ${currentWord}. Show the next word.`}
              onClick={() => activate(index, true)}
              onFocus={() => activate(index, true)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") activate(index, true);
              }}
            >
              <span className="plr-cord" aria-hidden="true" />
              <span
                ref={(element) => {
                  swayRefs.current[index] = element;
                }}
                className="plr-sway"
                aria-hidden="true"
                onAnimationEnd={(event) => event.currentTarget.classList.remove("plr-is-swinging")}
              >
                <span className="plr-shell">
                  <span className="plr-cap plr-cap-top" />
                  <span
                    className="plr-word-ring"
                    style={{ "--turn": `${turn * -90}deg` } as CSSProperties}
                  >
                    {Array.from({ length: faceCount }, (_, face) => (
                      <span key={face} className="plr-face" style={{ "--face": face } as CSSProperties}>
                        <span>{lantern.words[face % Math.max(1, lantern.words.length)]}</span>
                      </span>
                    ))}
                  </span>
                  <span className="plr-cap plr-cap-bottom" />
                </span>
                <span className="plr-tassel" />
              </span>
            </button>
          );
        })}
      </div>
      <ul className="plr-word-list" aria-label="Every lantern word">
        {allWords.map((word, index) => (
          <li key={`${word}-${index}`}>{word}</li>
        ))}
      </ul>
    </section>
  );
}
