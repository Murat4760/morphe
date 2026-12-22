"use client";

import { Fragment, useEffect, useMemo, useRef, type CSSProperties } from "react";

import "./tokens.css";
import "./fold-text.css";

export interface FoldTextProps {
  text: string;
  className?: string;
  style?: CSSProperties;
}

type FoldLetter = {
  char: string;
  index: number;
};

export function FoldText({ text, className, style }: FoldTextProps) {
  const root = useRef<HTMLHeadingElement>(null);
  const normalized = text.trim().replace(/\s+/g, " ");
  const words = useMemo(() => {
    let index = 0;
    return normalized.split(" ").map((word) => ({
      word,
      letters: Array.from(word).map((char): FoldLetter => ({ char, index: index++ })),
    }));
  }, [normalized]);

  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("go");
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("go");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="js contents">
      <h1
        ref={root}
        className={className}
        style={style}
        data-fold=""
        data-play=""
      >
        <span className="fold-sr">{normalized}</span>
        <span aria-hidden="true">
          {words.map(({ word, letters }, wordIndex) => (
            <Fragment key={`${word}-${wordIndex}`}>
              {wordIndex > 0 ? " " : null}
              <span className="fold-word">
                {letters.map((letter) => (
                  <span
                    key={`${letter.char}-${letter.index}`}
                    className="fold-ch"
                    style={{ "--fold-i": letter.index } as CSSProperties}
                  >
                    {letter.char}
                  </span>
                ))}
              </span>
            </Fragment>
          ))}
        </span>
      </h1>
    </div>
  );
}

export default FoldText;
