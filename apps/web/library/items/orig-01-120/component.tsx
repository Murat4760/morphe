"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./guest-question-board.css";

export type GuestQuestion = {
  id: string;
  question: string;
  houseAnswer: string;
  guestAnswer?: string;
  initialCount: number;
};

export type GuestQuestionBoardHandle = {
  toggleSameQuestion: (id: string) => void;
};

export type GuestQuestionBoardProps = {
  questions?: GuestQuestion[];
  reducedMotion?: boolean;
  className?: string;
};

type BoardEntry = GuestQuestion & {
  count: number;
  voted: boolean;
  order: number;
};

const fallbackQuestions: GuestQuestion[] = [
  {
    id: "terrace",
    question: "Is the terrace covered?",
    houseAnswer: "Yes, it has a fixed cover and side screens.",
    guestAnswer: "It stayed dry through light rain.",
    initialCount: 11,
  },
  {
    id: "pram",
    question: "Can we bring a pram?",
    houseAnswer: "Yes, the side entrance has no steps.",
    initialCount: 11,
  },
  {
    id: "parking",
    question: "Is there parking nearby?",
    houseAnswer: "The side street has paid parking after 18:00.",
    initialCount: 4,
  },
];

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useSystemReducedMotion(enabled: boolean) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [enabled]);

  return enabled ? reduced : false;
}

const GuestQuestionBoard = forwardRef<GuestQuestionBoardHandle, GuestQuestionBoardProps>(function GuestQuestionBoard(
  { questions = fallbackQuestions, reducedMotion, className = "" },
  ref,
) {
  const [entries, setEntries] = useState<BoardEntry[]>(() =>
    questions.map((question, order) => ({
      ...question,
      count: Math.max(0, question.initialCount),
      voted: false,
      order,
    })),
  );
  const [announcement, setAnnouncement] = useState("");
  const rowRefs = useRef(new Map<string, HTMLElement>());
  const positionsRef = useRef(new Map<string, number>());
  const animationsRef = useRef(new Set<Animation>());
  const firstLayoutRef = useRef(true);
  const systemReduced = useSystemReducedMotion(reducedMotion === undefined);
  const motionReduced = reducedMotion ?? systemReduced;

  const ordered = useMemo(
    () =>
      [...entries].sort(
        (a, b) => b.count - a.count || Number(b.voted) - Number(a.voted) || a.order - b.order,
      ),
    [entries],
  );

  const toggleSameQuestion = useCallback(
    (id: string) => {
      const target = entries.find((entry) => entry.id === id);
      if (!target) return;
      const nextCount = Math.max(0, target.count + (target.voted ? -1 : 1));
      setEntries((current) =>
        current.map((entry) =>
          entry.id === id ? { ...entry, count: nextCount, voted: !entry.voted } : entry,
        ),
      );
      setAnnouncement(`${target.question} now has ${nextCount} same-question marks.`);
    },
    [entries],
  );

  useImperativeHandle(ref, () => ({ toggleSameQuestion }), [toggleSameQuestion]);

  useIsomorphicLayoutEffect(() => {
    const currentPositions = new Map<string, number>();
    for (const entry of ordered) {
      const row = rowRefs.current.get(entry.id);
      if (row) currentPositions.set(entry.id, row.offsetTop);
    }

    const previousPositions = positionsRef.current;
    positionsRef.current = currentPositions;

    if (firstLayoutRef.current) {
      firstLayoutRef.current = false;
      return;
    }
    if (motionReduced) {
      animationsRef.current.forEach((animation) => animation.cancel());
      return;
    }

    for (const entry of ordered) {
      const row = rowRefs.current.get(entry.id);
      const before = previousPositions.get(entry.id);
      const after = currentPositions.get(entry.id);
      if (!row || before === undefined || after === undefined || before === after) continue;
      const animation = row.animate(
        [{ transform: `translateY(${before - after}px)` }, { transform: "translateY(0px)" }],
        {
          duration: 280,
          easing: "cubic-bezier(0.23, 1, 0.32, 1)",
        },
      );
      animationsRef.current.add(animation);
      animation.finished
        .then(() => animationsRef.current.delete(animation))
        .catch(() => animationsRef.current.delete(animation));
    }
  }, [ordered, motionReduced]);

  useEffect(
    () => () => {
      animationsRef.current.forEach((animation) => animation.cancel());
    },
    [],
  );

  return (
    <section
      className={`gqb${reducedMotion ? " gqb--reduced" : ""}${className ? ` ${className}` : ""}`}
      aria-label="Guest question board"
    >
      <div className="gqb__card">
        <h2 className="gqb__visually-hidden">Questions asked by guests</h2>
        <div className="gqb__list">
          {ordered.map((entry) => (
            <article
              className={`gqb__row${entry.voted ? " is-voted" : ""}`}
              key={entry.id}
              ref={(node) => {
                if (node) rowRefs.current.set(entry.id, node);
                else rowRefs.current.delete(entry.id);
              }}
            >
              <div className="gqb__copy">
                <h3 className="gqb__question">{entry.question}</h3>
                <p className="gqb__answer">
                  <strong>House</strong> {entry.houseAnswer}
                  {entry.guestAnswer && (
                    <>
                      {" "}
                      <strong>Guest</strong> {entry.guestAnswer}
                    </>
                  )}
                </p>
              </div>
              <button
                aria-label={`${entry.count} same question: ${entry.question}`}
                aria-pressed={entry.voted}
                className="gqb__vote"
                onClick={() => toggleSameQuestion(entry.id)}
                type="button"
              >
                <span className="gqb__count">{entry.count}</span>
                <span className="gqb__same">Same question</span>
              </button>
            </article>
          ))}
        </div>
        <span className="gqb__visually-hidden" role="status">
          {announcement}
        </span>
      </div>
    </section>
  );
});

export default GuestQuestionBoard;
