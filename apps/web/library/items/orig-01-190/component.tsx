"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./sliding-photo-puzzle.css";

export type SlidingPhotoPuzzleProps = {
  imageSrc?: string;
  imageAlt?: string;
  autoDemo?: boolean;
  seed?: number;
  className?: string;
};

type MoveResult = {
  board: number[];
  direction: "up" | "down" | "left" | "right";
};

const SOLVED = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const BLANK = 8;
const rowWords = ["one", "two", "three"];
const columnWords = ["one", "two", "three"];
const cropColumns = [16.6667, 50, 83.3333];
const arrowKeys = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

function seededRandom(seed: number) {
  let state = (Math.floor(seed) >>> 0) || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function isSolved(board: number[]) {
  return board.every((tile, position) => tile === position);
}

function positionOf(board: number[], tile: number) {
  return board.indexOf(tile);
}

function neighbourPositions(position: number) {
  const row = Math.floor(position / 3);
  const column = position % 3;
  return [
    row > 0 ? position - 3 : -1,
    row < 2 ? position + 3 : -1,
    column > 0 ? position - 1 : -1,
    column < 2 ? position + 1 : -1,
  ].filter((neighbour) => neighbour >= 0);
}

function moveTileInBoard(board: number[], tile: number): MoveResult | null {
  const tilePosition = positionOf(board, tile);
  const blankPosition = positionOf(board, BLANK);
  if (tilePosition < 0 || blankPosition < 0) return null;
  const tileRow = Math.floor(tilePosition / 3);
  const tileColumn = tilePosition % 3;
  const blankRow = Math.floor(blankPosition / 3);
  const blankColumn = blankPosition % 3;
  let direction: MoveResult["direction"] | null = null;

  if (tileRow === blankRow && tileColumn === blankColumn - 1) direction = "right";
  if (tileRow === blankRow && tileColumn === blankColumn + 1) direction = "left";
  if (tileColumn === blankColumn && tileRow === blankRow - 1) direction = "down";
  if (tileColumn === blankColumn && tileRow === blankRow + 1) direction = "up";
  if (!direction) return null;

  const next = board.slice();
  next[blankPosition] = tile;
  next[tilePosition] = BLANK;
  return { board: next, direction };
}

function tileForArrow(board: number[], key: string) {
  const blankPosition = positionOf(board, BLANK);
  const row = Math.floor(blankPosition / 3);
  const column = blankPosition % 3;
  let position = -1;
  if (key === "ArrowRight" && column > 0) position = blankPosition - 1;
  if (key === "ArrowLeft" && column < 2) position = blankPosition + 1;
  if (key === "ArrowDown" && row > 0) position = blankPosition - 3;
  if (key === "ArrowUp" && row < 2) position = blankPosition + 3;
  return position >= 0 ? board[position] : null;
}

function shuffledPlan(steps: number, random: () => number) {
  const board = SOLVED.slice();
  const moves: number[] = [];
  let blank = positionOf(board, BLANK);
  let previousBlank = -1;

  for (let step = 0; step < steps; step += 1) {
    const choices = neighbourPositions(blank).filter((position) => position !== previousBlank);
    const chosen = choices[Math.floor(random() * choices.length)];
    moves.push(board[chosen]);
    board[blank] = board[chosen];
    board[chosen] = BLANK;
    previousBlank = blank;
    blank = chosen;
  }

  if (isSolved(board)) {
    const chosen = neighbourPositions(blank)[0];
    moves.push(board[chosen]);
    board[blank] = board[chosen];
    board[chosen] = BLANK;
  }

  return { board, moves };
}

function directionFrom(board: number[], tile: number) {
  return moveTileInBoard(board, tile)?.direction ?? null;
}

export default function SlidingPhotoPuzzle({
  imageSrc = "/library/samples/02.webp",
  imageAlt = "Baked fish with lemon and tomato",
  autoDemo = false,
  seed = 19,
  className = "",
}: SlidingPhotoPuzzleProps) {
  const rootRef = useRef<HTMLElement>(null);
  const touched = useRef(false);
  const shuffleCount = useRef(0);
  const [board, setBoard] = useState<number[]>(SOLVED);
  const [moves, setMoves] = useState(0);
  const [status, setStatus] = useState("Puzzle ready.");
  const [still, setStill] = useState<boolean | null>(null);
  const boardRef = useRef(board);
  const movesRef = useRef(moves);
  boardRef.current = board;
  movesRef.current = moves;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setStill(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const finishMove = useCallback((result: MoveResult, tile: number) => {
    boardRef.current = result.board;
    setBoard(result.board);
    const count = movesRef.current + 1;
    movesRef.current = count;
    setMoves(count);
    if (isSolved(result.board)) {
      setStatus(`Picture complete in ${count} moves.`);
    } else {
      setStatus(`Tile ${tile + 1} moved ${result.direction}.`);
    }
  }, []);

  const performMove = useCallback(
    (tile: number) => {
      const result = moveTileInBoard(boardRef.current, tile);
      if (!result) {
        setStatus(`Tile ${tile + 1} cannot move now.`);
        return false;
      }
      finishMove(result, tile);
      return true;
    },
    [finishMove]
  );

  const shufflePuzzle = useCallback(
    (announce = true) => {
      shuffleCount.current += 1;
      const random = seededRandom(seed + shuffleCount.current * 101);
      const next = shuffledPlan(24, random).board;
      boardRef.current = next;
      setBoard(next);
      movesRef.current = 0;
      setMoves(0);
      setStatus(announce ? "Puzzle shuffled. It can still be solved." : "Puzzle shuffled.");
    },
    [seed]
  );

  const showPicture = useCallback(() => {
    const next = SOLVED.slice();
    boardRef.current = next;
    setBoard(next);
    setStatus(`Picture shown. ${movesRef.current} moves counted.`);
  }, []);

  useEffect(() => {
    if (!autoDemo || still !== false) return undefined;
    let cancelled = false;
    const timers: number[] = [];
    const plan = shuffledPlan(10, seededRandom(seed + 501)).moves.slice(0, 8);
    const stepDelay = still ? 190 : 250;

    const runMove = (tile: number) => {
      if (cancelled || touched.current) return;
      const result = moveTileInBoard(boardRef.current, tile);
      if (result) finishMove(result, tile);
    };

    timers.push(
      window.setTimeout(() => {
        if (cancelled || touched.current) return;
        setStatus("Watch the tiles slide.");
        plan.forEach((tile, index) => {
          timers.push(window.setTimeout(() => runMove(tile), 120 + index * stepDelay));
        });
      }, 260)
    );

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [autoDemo, still, seed, finishMove]);

  const chooseTile = (tile: number) => {
    touched.current = true;
    performMove(tile);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!arrowKeys.has(event.key)) return;
    event.preventDefault();
    touched.current = true;
    const tile = tileForArrow(boardRef.current, event.key);
    if (tile === null) {
      setStatus("No tile can move that way.");
      return;
    }
    performMove(tile);
  };

  const solved = isSolved(board);

  return (
    <section
      ref={rootRef}
      className={`spp ${className}`.trim()}
      data-motion={still ? "still" : "moving"}
      aria-label="Sliding photo puzzle"
      onPointerDown={() => {
        touched.current = true;
      }}
    >
      <div className="spp-inner">
        <div className="spp-board-wrap">
          <div
            className="spp-board"
            role="group"
            aria-label={`Nine sliding tiles made from a photo of ${imageAlt}`}
            onKeyDown={handleKeyDown}
          >
            {board.map((tile, position) => {
              if (tile === BLANK) return null;
              const row = Math.floor(position / 3);
              const column = position % 3;
              const sourceRow = Math.floor(tile / 3);
              const sourceColumn = tile % 3;
              const direction = directionFrom(board, tile);
              return (
                <button
                  key={tile}
                  type="button"
                  className="spp-tile"
                  aria-label={`Tile ${tile + 1}, row ${rowWords[row]}, column ${columnWords[column]}${
                    direction ? `, moves ${direction}` : ", cannot move now"
                  }`}
                  style={{
                    transform: `translate(${column * 100}%, ${row * 100}%)`,
                    backgroundImage: `url("${imageSrc}")`,
                    backgroundPosition: `${cropColumns[sourceColumn]}% ${sourceRow * 50}%`,
                  }}
                  onClick={() => chooseTile(tile)}
                >
                  <span aria-hidden="true" className="spp-number">
                    {tile + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="spp-side">
          <h2 className="spp-title">Plate puzzle</h2>
          <p className="spp-moves">{moves} moves</p>
          <button type="button" className="spp-action" onClick={() => {
            touched.current = true;
            shufflePuzzle();
          }}>
            Shuffle
          </button>
          <button type="button" className="spp-action spp-action-quiet" onClick={() => {
            touched.current = true;
            showPicture();
          }} disabled={solved}>
            Show picture
          </button>
          <p className="spp-status" aria-live="polite">
            {status}
          </p>
        </div>
      </div>
    </section>
  );
}
