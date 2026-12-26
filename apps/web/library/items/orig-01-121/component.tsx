"use client";

import { useMemo, type CSSProperties } from "react";
import "./felt-letter-board.css";

export type FeltLetterBoardProps = {
  text?: string;
  lineLength?: number;
  seed?: number | string;
  letterDelay?: number;
  reducedMotion?: boolean;
  className?: string;
};

type Cell = {
  key: string;
  character: string;
  filled: boolean;
  style?: CSSProperties;
};

const fallbackText = "TODAY’S MENU SOUP AT NOON FRESH BREAD";

function characters(value: string) {
  return Array.from(value);
}

function splitWord(word: string, limit: number) {
  const letters = characters(word);
  if (letters.length <= limit) return [word];
  const parts: string[] = [];
  for (let index = 0; index < letters.length; index += limit) {
    parts.push(letters.slice(index, index + limit).join(""));
  }
  return parts;
}

function wrapLines(text: string, limit: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [""];
  const words = clean.split(" ").flatMap((word) => splitWord(word, limit));
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const wordLength = characters(word).length;
    const currentLength = characters(current).length;
    if (!current) {
      current = word;
    } else if (currentLength + 1 + wordLength <= limit) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
    if (characters(current).length === limit) {
      lines.push(current);
      current = "";
    }
  }
  if (current) lines.push(current);
  return lines;
}

function seedValue(seed: number | string) {
  if (typeof seed === "number" && Number.isFinite(seed)) return seed >>> 0;
  const text = String(seed);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619) >>> 0;
  }
  return hash;
}

function seededNoise(seed: number, index: number) {
  let value = (seed + Math.imul(index + 1, 374761393)) >>> 0;
  value = Math.imul(value ^ (value >>> 13), 1274126177) >>> 0;
  value ^= value >>> 16;
  return (value >>> 0) / 4294967296;
}

export default function FeltLetterBoard({
  text = fallbackText,
  lineLength = 12,
  seed = text,
  letterDelay = 18,
  reducedMotion,
  className = "",
}: FeltLetterBoardProps) {
  const columns = Math.max(4, Math.min(24, Math.round(lineLength)));
  const rows = useMemo(() => {
    const baseSeed = seedValue(seed);
    const delayStep = Math.max(0, letterDelay);
    return wrapLines(text, columns).map((line, lineIndex) => {
      const letters = characters(line);
      return Array.from({ length: columns }, (_, columnIndex): Cell => {
        const character = letters[columnIndex] ?? "";
        const filled = Boolean(character && character !== " ");
        const serial = lineIndex * columns + columnIndex;
        if (!filled) {
          return {
            key: `${lineIndex}-${columnIndex}`,
            character: "",
            filled: false,
          };
        }
        const liftNoise = seededNoise(baseSeed, serial * 3 + 1);
        const tiltNoise = seededNoise(baseSeed, serial * 3 + 2);
        const orderNoise = seededNoise(baseSeed, serial * 3 + 3);
        return {
          key: `${lineIndex}-${columnIndex}`,
          character,
          filled,
          style: {
            "--letter-lift": `${(liftNoise - 0.5) * 0.13}em`,
            "--letter-tilt": `${(tiltNoise - 0.5) * 3.6}deg`,
            "--letter-delay": `${serial * delayStep + orderNoise * 54}ms`,
          } as CSSProperties,
        };
      });
    });
  }, [columns, letterDelay, seed, text]);

  return (
    <section
      className={`flb${reducedMotion ? " flb--reduced" : ""}${className ? ` ${className}` : ""}`}
      aria-label="Felt letter board"
    >
      <div className="flb__board" style={{ "--line-length": columns } as CSSProperties}>
        <p className="flb__visually-hidden">{text}</p>
        <div className="flb__lines" aria-hidden="true">
          {rows.map((row, lineIndex) => (
            <div className="flb__line" key={`line-${lineIndex}`}>
              {row.map((cell) => (
                <span className="flb__cell" key={cell.key}>
                  {cell.filled && (
                    <span className="flb__letter" style={cell.style}>
                      {cell.character}
                    </span>
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
