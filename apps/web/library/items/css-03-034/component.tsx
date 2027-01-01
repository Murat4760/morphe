"use client";

import { useEffect, useRef } from "react";
import "./voice-note.css";

export type VoiceNotePlayerProps = {
  duration?: number;
  seed?: number;
  bars?: number;
  peaks?: number[];
  src?: string;
  label?: string;
  autoPlay?: boolean;
  showRate?: boolean;
  className?: string;
};

const RATES = [1, 1.5, 2];

function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds + 1e-6));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function speech(length: number, seed: number) {
  const random = rng(seed);
  const out: number[] = [];
  while (out.length < length) {
    const wordLength = 2 + Math.floor(random() * 5);
    const peak = 0.42 + random() * 0.58;
    for (let index = 0; index < wordLength && out.length < length; index += 1) {
      const shape = Math.sin((Math.PI * (index + 0.5)) / wordLength);
      out.push(Math.max(0.14, peak * (0.5 + 0.5 * shape) * (0.78 + 0.22 * random())));
    }
    const gap = random() < 0.16 ? 2 : random() < 0.55 ? 1 : 0;
    for (let index = 0; index < gap && out.length < length; index += 1) out.push(0.07 + random() * 0.07);
  }
  return out;
}

export default function VoiceNotePlayer({
  duration = 47,
  seed = 1,
  bars = 40,
  peaks,
  src,
  label = "Voice note",
  autoPlay = false,
  showRate = true,
  className = "",
}: VoiceNotePlayerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const rateRef = useRef<HTMLButtonElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const peaksKey = peaks?.join(",") ?? "";

  useEffect(() => {
    const el = rootRef.current;
    const wave = waveRef.current;
    const button = playRef.current;
    const time = timeRef.current;
    const rateButton = rateRef.current;
    if (!el || !wave || !button || !time) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const preview = Boolean(el.closest("[data-preview-item]"));
    const standaloneReduced = reduce.matches && !preview;
    const total = Math.max(1, duration);
    const levels = peaksKey
      ? peaksKey.split(",").map((entry) => Math.max(0, Math.min(1, Number(entry) || 0)))
      : speech(Math.max(1, Math.round(bars)), seed);
    const count = levels.length;

    const row = (classNameValue: string) => {
      const element = document.createElement("div");
      element.className = classNameValue;
      element.setAttribute("aria-hidden", "true");
      element.style.setProperty("--n", String(count));
      for (const level of levels) {
        const bar = document.createElement("span");
        bar.className = "vn-bar";
        bar.style.setProperty("--a", level.toFixed(3));
        element.appendChild(bar);
      }
      wave.appendChild(element);
      return Array.from(element.children) as HTMLElement[];
    };

    const barsA = row("vn-bars");
    const barsB = row("vn-bars vn-played");
    const played = wave.querySelector<HTMLElement>(".vn-played");
    const head = document.createElement("div");
    head.className = "vn-head";
    head.setAttribute("aria-hidden", "true");
    head.innerHTML = '<span class="vn-thumb"></span>';
    wave.appendChild(head);
    if (!played) return undefined;

    wave.setAttribute("role", "slider");
    wave.setAttribute("aria-valuemin", "0");
    wave.setAttribute("aria-valuemax", String(total));

    const options: KeyframeAnimationOptions = {
      duration: total * 1000,
      fill: "both",
      easing: reduce.matches ? `steps(${Math.round(total)}, end)` : "linear",
    };
    const fill = played.animate(
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }],
      options,
    );
    const move = head.animate(
      [{ transform: "translateX(-100%)" }, { transform: "translateX(0%)" }],
      options,
    );
    for (const animation of [fill, move]) {
      animation.pause();
      animation.currentTime = 0;
      animation.persist();
    }

    let playing = false;
    let rate = 0;
    let started = false;
    let lastSec = -1;
    let lastT = -1;
    let dragging = false;
    let raf = 0;
    let lifted: number[] = [];
    const audio = audioRef.current;

    const now = () => Math.min(total, Math.max(0, (Number(fill.currentTime) || 0) / 1000));
    const setPlaying = (on: boolean, quiet = false) => {
      const was = playing;
      playing = on;
      if (!quiet && was !== on) el.dispatchEvent(new CustomEvent(on ? "play" : "pause", { bubbles: true }));
      el.classList.toggle("is-playing", on);
      button.setAttribute("aria-label", `${on ? "Pause" : "Play"} voice note`);
    };
    const syncAudioTime = () => {
      if (!audio || !src) return;
      try {
        audio.currentTime = now();
      } catch {
        // Some browsers refuse to seek before metadata arrives.
      }
    };

    function sync() {
      const current = now();
      if (current === lastT) return;
      lastT = current;
      const second = Math.floor(current + 1e-6);
      time!.textContent = clock(started || current > 0 ? current : total);
      if (second !== lastSec) {
        lastSec = second;
        wave!.setAttribute("aria-valuenow", String(second));
        wave!.setAttribute("aria-valuetext", `${clock(current)} of ${clock(total)}`);
      }
      bump(playing || dragging ? (current / total) * count : -1);
    }

    function seek(seconds: number) {
      const next = Math.max(0, Math.min(total, seconds));
      if (!playing) {
        fill.pause();
        move.pause();
      }
      fill.currentTime = next * 1000;
      move.currentTime = next * 1000;
      if (next > 0) {
        started = true;
        el!.classList.add("is-started");
      }
      if (audio && src) syncAudioTime();
      sync();
    }

    function play() {
      if (now() >= total - 0.05) seek(0);
      started = true;
      el!.classList.add("is-started");
      fill.play();
      move.play();
      setPlaying(true);
      if (audio && src) {
        syncAudioTime();
        audio.playbackRate = RATES[rate];
        void audio.play().catch(() => {
          // The silent waveform remains usable when playback is blocked or the source is missing.
        });
      }
    }

    function pause() {
      fill.pause();
      move.pause();
      setPlaying(false);
      audio?.pause();
    }

    function bump(position: number) {
      for (const index of lifted) {
        barsA[index].style.transform = "";
        barsB[index].style.transform = "";
      }
      lifted = [];
      if (position < 0 || reduce.matches) return;
      for (
        let index = Math.max(0, Math.floor(position) - 2);
        index <= Math.min(count - 1, Math.ceil(position) + 2);
        index += 1
      ) {
        const distance = index + 0.5 - position;
        const scale = 1 + 0.42 * levels[index] * Math.exp((-distance * distance) / 1.1);
        barsA[index].style.transform = `scaleY(${scale.toFixed(3)})`;
        barsB[index].style.transform = `scaleY(${scale.toFixed(3)})`;
        lifted.push(index);
      }
    }

    const loop = () => {
      sync();
      raf = requestAnimationFrame(loop);
    };
    loop();

    const at = (event: PointerEvent) => {
      const rect = wave.getBoundingClientRect();
      seek(((event.clientX - rect.left) / rect.width) * total);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.button > 0) return;
      dragging = true;
      el.classList.add("is-scrubbing");
      wave.setPointerCapture(event.pointerId);
      at(event);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (dragging) at(event);
    };
    const endDrag = () => {
      dragging = false;
      el.classList.remove("is-scrubbing");
      sync();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const current = now();
      if (event.key === "ArrowRight" || event.key === "ArrowUp") seek(Math.floor(current) + 1);
      else if (event.key === "ArrowLeft" || event.key === "ArrowDown") seek(Math.ceil(current) - 1);
      else if (event.key === "PageUp") seek(current + 5);
      else if (event.key === "PageDown") seek(current - 5);
      else if (event.key === "Home") seek(0);
      else if (event.key === "End") seek(total);
      else if (event.key === " " || event.key === "Enter") {
        if (playing) pause();
        else play();
      } else return;
      event.preventDefault();
    };
    const onPlayClick = () => {
      if (playing) pause();
      else play();
    };
    const onRateClick = () => {
      rate = (rate + 1) % RATES.length;
      fill.updatePlaybackRate(RATES[rate]);
      move.updatePlaybackRate(RATES[rate]);
      if (audio) audio.playbackRate = RATES[rate];
      if (rateButton) {
        rateButton.textContent = `${RATES[rate]}x`;
        rateButton.setAttribute("aria-label", `Playback speed ${RATES[rate]}x`);
      }
    };

    fill.onfinish = () => {
      if (!playing) return;
      setPlaying(false, true);
      audio?.pause();
      el.classList.add("is-heard");
      bump(-1);
      el.dispatchEvent(new CustomEvent("ended", { bubbles: true }));
    };

    wave.addEventListener("pointerdown", onPointerDown);
    wave.addEventListener("pointermove", onPointerMove);
    wave.addEventListener("pointerup", endDrag);
    wave.addEventListener("pointercancel", endDrag);
    wave.addEventListener("keydown", onKeyDown);
    button.addEventListener("click", onPlayClick);
    rateButton?.addEventListener("click", onRateClick);

    el.classList.add("is-ready");
    setPlaying(false, true);
    sync();

    const autoTimer = autoPlay && !standaloneReduced ? window.setTimeout(play, 220) : 0;

    return () => {
      window.clearTimeout(autoTimer);
      cancelAnimationFrame(raf);
      fill.cancel();
      move.cancel();
      wave.removeEventListener("pointerdown", onPointerDown);
      wave.removeEventListener("pointermove", onPointerMove);
      wave.removeEventListener("pointerup", endDrag);
      wave.removeEventListener("pointercancel", endDrag);
      wave.removeEventListener("keydown", onKeyDown);
      button.removeEventListener("click", onPlayClick);
      rateButton?.removeEventListener("click", onRateClick);
      audio?.pause();
      for (const element of [...wave.querySelectorAll(".vn-bars, .vn-head")]) element.remove();
      el.classList.remove("is-ready", "is-playing", "is-scrubbing", "is-started", "is-heard");
    };
  }, [autoPlay, bars, duration, peaksKey, seed, showRate, src]);

  return (
    <div className={`voice-note ${className}`.trim()} ref={rootRef}>
      <button className="vn-play" type="button" aria-label="Play voice note" ref={playRef}>
        <svg className="vn-i-play" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M3 1.6v10.8a.6.6 0 0 0 .9.5l8.6-5.4a.6.6 0 0 0 0-1L3.9 1.1a.6.6 0 0 0-.9.5Z" />
        </svg>
        <svg className="vn-i-pause" viewBox="0 0 14 14" aria-hidden="true">
          <rect x="2.5" y="1.5" width="3.2" height="11" rx="1" />
          <rect x="8.3" y="1.5" width="3.2" height="11" rx="1" />
        </svg>
      </button>
      <div className="vn-wave" tabIndex={0} aria-label={`${label}, position`} ref={waveRef} />
      <span className="vn-time" ref={timeRef}>
        {clock(duration)}
      </span>
      {showRate ? (
        <button className="vn-rate" type="button" aria-label="Playback speed 1x" ref={rateRef}>
          1x
        </button>
      ) : null}
      {src ? <audio ref={audioRef} src={src} preload="metadata" /> : null}
    </div>
  );
}
