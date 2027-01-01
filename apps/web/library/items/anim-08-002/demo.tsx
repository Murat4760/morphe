"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import {
  MusicNote01Icon,
  PauseIcon,
  PlayIcon,
  Video01Icon,
  VolumeHighIcon,
  VolumeLowIcon,
  VolumeOffIcon,
  type PlayIconHandle,
} from "./component";

type IconHandle = PlayIconHandle;

const volumes = [
  { id: "off", label: "Muted", Icon: VolumeOffIcon },
  { id: "low", label: "Low", Icon: VolumeLowIcon },
  { id: "high", label: "High", Icon: VolumeHighIcon },
] as const;

const sequence = ["note", "play", "vol-low", "vol-high", "video", "side"];

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const iconRefs = useRef<Record<string, IconHandle | null>>({});
  const [playing, setPlaying] = useState(true);
  const [volume, setVolume] = useState(1);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [userInteracted, setUserInteracted] = useState(false);

  useEffect(() => {
    if (reducedFrame !== false || userInteracted) return undefined;
    let step = 0;
    let startTimer = 0;
    let stopTimer = 0;
    const play = () => {
      if (step >= sequence.length) return;
      const id = sequence[step];
      setActiveId(id);
      iconRefs.current[id]?.startAnimation();
      stopTimer = window.setTimeout(() => {
        iconRefs.current[id]?.stopAnimation();
        setActiveId((current) => (current === id ? null : current));
        step += 1;
        if (step < sequence.length) startTimer = window.setTimeout(play, 20);
      }, 700);
    };
    startTimer = window.setTimeout(play, 250);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(stopTimer);
    };
  }, [reducedFrame, userInteracted]);

  const start = (id: string) => {
    setUserInteracted(true);
    setActiveId(id);
    iconRefs.current[id]?.startAnimation();
  };

  const stop = (id: string) => {
    iconRefs.current[id]?.stopAnimation();
    setActiveId((current) => (current === id ? null : current));
  };

  const TransportIcon = playing ? PauseIcon : PlayIcon;

  return (
    <div ref={rootRef} className="@container h-full w-full bg-paper text-ink" style={{ boxSizing: "border-box", paddingBottom: "56px" }}>
      <section className="shelf box-border flex h-full w-full flex-col overflow-hidden p-[2cqw]" aria-label="Dining room sound controls">
        <div className="flex items-baseline justify-between gap-[2cqw] border-b border-rail pb-[1.1cqw]">
          <h2 className="display text-[5.2cqw] leading-none">Room sound</h2>
          <p className="shrink-0 text-[3cqw] font-semibold leading-none text-steel">House playlist</p>
        </div>

        <div className="flex flex-1 flex-col justify-evenly">
        <div className="flex items-center gap-[1.6cqw]">
          <button
            type="button"
            aria-label="Playlist notes"
            className={`flex h-[11cqw] w-[11cqw] shrink-0 items-center justify-center rounded-[1.2cqw] border transition-colors duration-150 ease-out ${
              activeId === "note" ? "border-ink" : "border-rail hover:border-ink"
            }`}
            onMouseEnter={() => start("note")}
            onMouseLeave={() => stop("note")}
            onFocus={() => start("note")}
            onBlur={() => stop("note")}
          >
            <MusicNote01Icon
              ref={(instance: IconHandle | null) => {
                iconRefs.current.note = instance;
              }}
              aria-hidden="true"
              size={26}
              className="w-[7cqw] [&_svg]:h-auto [&_svg]:w-full"
            />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[3.6cqw] font-bold leading-tight">Amber Room Trio, set B</p>
            <p className="mt-[0.5cqw] text-[3.1cqw] leading-none text-steel">Side two, pressed this week</p>
          </div>
        </div>

        <div className="flex items-center gap-[1.2cqw]">
          <span className="shrink-0 text-[2.9cqw] leading-none text-steel">12:40</span>
          <div className="h-[0.9cqw] min-w-0 flex-1 overflow-hidden rounded-full bg-rail" role="presentation">
            <div className="h-full w-[38%] rounded-full bg-ink" />
          </div>
          <span className="shrink-0 text-[2.9cqw] leading-none text-steel">34:00</span>
        </div>

        <div className="flex items-center justify-between gap-[1.6cqw]">
          <button
            type="button"
            aria-label={playing ? "Pause playlist" : "Play playlist"}
            aria-pressed={playing}
            className={`flex h-[10cqw] min-h-10 w-[10cqw] min-w-10 items-center justify-center rounded-full border transition-colors duration-150 ease-out active:scale-[0.96] ${
              activeId === "play" ? "border-ink" : "border-ink hover:bg-white"
            }`}
            onClick={() => {
              setPlaying((current) => !current);
              iconRefs.current.play?.startAnimation();
            }}
            onMouseEnter={() => start("play")}
            onMouseLeave={() => stop("play")}
            onFocus={() => start("play")}
            onBlur={() => stop("play")}
          >
            <TransportIcon
              ref={(instance: IconHandle | null) => {
                iconRefs.current.play = instance;
              }}
              aria-hidden="true"
              size={24}
              className="w-[5.5cqw] [&_svg]:h-auto [&_svg]:w-full"
            />
          </button>

          <div className="flex overflow-hidden rounded-[1.2cqw] border border-rail" role="group" aria-label="Speaker volume">
            {volumes.map(({ id, label, Icon }, index) => (
              <button
                key={id}
                type="button"
                aria-label={`Volume ${label.toLowerCase()}`}
                aria-pressed={volume === index}
                className={`flex h-[8cqw] min-h-10 w-[9cqw] min-w-10 items-center justify-center transition-colors duration-150 ease-out ${
                  volume === index ? "bg-ink text-paper" : "bg-white text-ink hover:bg-paper"
                } ${index > 0 ? "border-l border-rail" : ""}`}
                onClick={() => setVolume(index)}
                onMouseEnter={() => start(`vol-${id}`)}
                onMouseLeave={() => stop(`vol-${id}`)}
                onFocus={() => start(`vol-${id}`)}
                onBlur={() => stop(`vol-${id}`)}
              >
                <Icon
                  ref={(instance: IconHandle | null) => {
                    iconRefs.current[`vol-${id}`] = instance;
                  }}
                  aria-hidden="true"
                  size={22}
                  className="w-[5cqw] [&_svg]:h-auto [&_svg]:w-full"
                />
              </button>
            ))}
          </div>
        </div>
        </div>

        <div className="border-t border-rail pt-[1.2cqw]">
          <div className="flex items-center justify-between gap-[1.6cqw]">
            <button
              type="button"
              className={`flex min-h-6 min-w-0 flex-1 items-center gap-[1.2cqw] rounded-[1.2cqw] border px-[1.4cqw] py-[1.1cqw] text-left transition-colors duration-150 ease-out ${
                activeId === "video" ? "border-ink" : "border-rail hover:border-ink"
              }`}
              onMouseEnter={() => start("video")}
              onMouseLeave={() => stop("video")}
              onFocus={() => start("video")}
              onBlur={() => stop("video")}
            >
              <Video01Icon
                ref={(instance: IconHandle | null) => {
                  iconRefs.current.video = instance;
                }}
                aria-hidden="true"
                size={20}
                className="w-[5cqw] shrink-0 [&_svg]:h-auto [&_svg]:w-full"
              />
              <span className="min-w-0 truncate text-[3.1cqw] font-semibold leading-tight">Kitchen camera</span>
            </button>
            <button
              type="button"
              className={`flex min-h-6 min-w-0 flex-1 items-center gap-[1.2cqw] rounded-[1.2cqw] border px-[1.4cqw] py-[1.1cqw] text-left transition-colors duration-150 ease-out ${
                activeId === "side" ? "border-ink" : "border-rail hover:border-ink"
              }`}
              onMouseEnter={() => start("side")}
              onMouseLeave={() => stop("side")}
              onFocus={() => start("side")}
              onBlur={() => stop("side")}
            >
              <MusicNote01Icon
                ref={(instance: IconHandle | null) => {
                  iconRefs.current.side = instance;
                }}
                aria-hidden="true"
                size={20}
                className="w-[5cqw] shrink-0 [&_svg]:h-auto [&_svg]:w-full"
              />
              <span className="min-w-0 truncate text-[3.1cqw] font-semibold leading-tight">Playlist notes</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
