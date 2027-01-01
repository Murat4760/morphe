"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";

import "./house-playlist-turntable.css";

export type PlaylistSleeve = {
  id: string;
  title: string;
  note: string;
  side: string;
  pattern: "lines" | "dots" | "blocks";
};

type HousePlaylistTurntableProps = {
  records: PlaylistSleeve[];
  initialRecordId?: string;
  autoDemo?: boolean;
  title?: string;
  className?: string;
  onChange?: (record: PlaylistSleeve) => void;
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function clampIndex(index: number, length: number) {
  if (!length) return 0;
  return Math.max(0, Math.min(length - 1, index));
}

export default function HousePlaylistTurntable({
  records,
  initialRecordId,
  autoDemo = false,
  title = "House playlist",
  className = "",
  onChange,
}: HousePlaylistTurntableProps) {
  const reactId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLElement>(null);
  const sleeveRefs = useRef(new Map<number, HTMLButtonElement>());
  const timersRef = useRef<number[]>([]);
  const userInterrupted = useRef(false);
  const recordsRef = useRef(records);
  const onChangeRef = useRef(onChange);
  recordsRef.current = records;
  onChangeRef.current = onChange;

  const firstIndex = Math.max(0, records.findIndex((record) => record.id === initialRecordId));
  const [selectedIndex, setSelectedIndex] = useState(firstIndex);
  const [visibleIndex, setVisibleIndex] = useState(firstIndex);
  const [armLifted, setArmLifted] = useState(false);
  const [discAway, setDiscAway] = useState(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const selectedRef = useRef(selectedIndex);
  selectedRef.current = selectedIndex;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  useEffect(() => {
    if (!records.length) return;
    if (selectedIndex < records.length) return;
    setSelectedIndex(0);
    setVisibleIndex(0);
  }, [records.length, selectedIndex]);

  useEffect(() => {
    if (reduced !== true) return;
    clearTimers();
    setVisibleIndex(selectedRef.current);
    setArmLifted(false);
    setDiscAway(false);
  }, [clearTimers, reduced]);

  const choose = useCallback(
    (index: number, source: "user" | "auto" = "user") => {
      const list = recordsRef.current;
      const nextIndex = clampIndex(index, list.length);
      const next = list[nextIndex];
      if (!next || selectedRef.current === nextIndex) return;
      if (source === "user") userInterrupted.current = true;

      selectedRef.current = nextIndex;
      setSelectedIndex(nextIndex);
      onChangeRef.current?.(next);
      clearTimers();

      if (reduced === true) {
        setVisibleIndex(nextIndex);
        setArmLifted(false);
        setDiscAway(false);
        return;
      }

      setArmLifted(true);
      setDiscAway(true);
      timersRef.current = [
        window.setTimeout(() => setVisibleIndex(nextIndex), 280),
        window.setTimeout(() => setDiscAway(false), 470),
        window.setTimeout(() => setArmLifted(false), 780),
      ];
    },
    [clearTimers, reduced],
  );

  useEffect(() => {
    if (!autoDemo || reduced !== false || records.length < 2) return undefined;
    const timers = [900, 3800, 6700].map((delay, step) =>
      window.setTimeout(() => {
        if (!userInterrupted.current) choose((step + 1) % records.length, "auto");
      }, delay),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo, choose, records.length, reduced]);

  const focusSleeve = (index: number) => {
    const nextIndex = clampIndex(index, records.length);
    sleeveRefs.current.get(nextIndex)?.focus();
  };

  const sleeveKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      focusSleeve((index + 1) % records.length);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      focusSleeve((index - 1 + records.length) % records.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusSleeve(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusSleeve(records.length - 1);
    }
  };

  const selected = records[clampIndex(selectedIndex, records.length)];
  const visible = records[clampIndex(visibleIndex, records.length)];
  if (!selected || !visible) return null;

  return (
    <section
      ref={rootRef}
      className={`playlist-turntable ${className}`.trim()}
      aria-labelledby={`${reactId}-title`}
      data-arm={armLifted ? "lifted" : "down"}
      data-disc-away={discAway || undefined}
      data-reduced={reduced === true || undefined}
    >
      <div className="playlist-turntable__frame">
        <div className="playlist-turntable__head">
          <div>
            <p>Silent sleeves</p>
            <h2 id={`${reactId}-title`}>{title}</h2>
          </div>
          <p className="playlist-turntable__status" role="status" aria-live="polite">
            {armLifted ? "Changing sleeve" : `${selected.title}, no audio`}
          </p>
        </div>

        <div className="playlist-turntable__body">
          <div className="playlist-turntable__stage">
            <div className="playlist-turntable__cover" data-pattern={visible.pattern} aria-hidden="true">
              <span className="playlist-turntable__cover-art" />
              <span className="playlist-turntable__cover-title">{visible.title}</span>
              <span className="playlist-turntable__cover-note">{visible.note}</span>
            </div>

            <div className="playlist-turntable__deck" aria-hidden="true">
              <div className="playlist-turntable__platter">
                <div className="playlist-turntable__disc">
                  <div className="playlist-turntable__rotor">
                    <span className="playlist-turntable__label">
                      <span>{visible.side}</span>
                    </span>
                  </div>
                </div>
                <div className="playlist-turntable__tonearm">
                  <span className="playlist-turntable__pivot" />
                  <span className="playlist-turntable__wand" />
                </div>
              </div>
            </div>
          </div>

          <div className="playlist-turntable__sleeves" aria-label="Choose a sleeve">
            {records.map((record, index) => {
              const active = index === selectedIndex;
              return (
                <button
                  ref={(node) => {
                    if (node) sleeveRefs.current.set(index, node);
                    else sleeveRefs.current.delete(index);
                  }}
                  type="button"
                  className="playlist-turntable__sleeve"
                  data-active={active || undefined}
                  data-pattern={record.pattern}
                  aria-pressed={active}
                  key={record.id}
                  onClick={() => choose(index)}
                  onKeyDown={(event) => sleeveKeyDown(event, index)}
                >
                  <span className="playlist-turntable__thumb" aria-hidden="true" />
                  <span className="playlist-turntable__sleeve-text">
                    <strong>{record.title}</strong>
                    <small>{record.note}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
