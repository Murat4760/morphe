"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import "./message-presets.css";

export type MessagePreset = {
  id: string;
  label: string;
  message: string;
};

export type MessagePresetsProps = {
  presets: MessagePreset[];
  phoneDisplay: string;
  phoneDigits: string;
  initialMessage?: string;
  preventNavigation?: boolean;
  autoDemo?: boolean;
  className?: string;
};

function useMotionPermission(rootRef: RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!query.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

export default function MessagePresets({
  presets,
  phoneDisplay,
  phoneDigits,
  initialMessage = "",
  preventNavigation = false,
  autoDemo = false,
  className = "",
}: MessagePresetsProps) {
  const rootRef = useRef<HTMLElement>(null);
  const motionAllowed = useMotionPermission(rootRef);
  const first = presets[0];
  const [message, setMessage] = useState(initialMessage || first?.message || "");
  const [activeId, setActiveId] = useState(first?.id ?? "");
  const [fadeKey, setFadeKey] = useState(0);
  const [notice, setNotice] = useState("Edit the message or choose a preset.");
  const timersRef = useRef<number[]>([]);

  const chatUrl = useMemo(() => {
    const text = encodeURIComponent(message.trim() || "Hello");
    return `https://wa.me/${phoneDigits.replace(/\D/g, "")}?text=${text}`;
  }, [message, phoneDigits]);

  const stopAuto = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  const applyPreset = (preset: MessagePreset) => {
    setActiveId(preset.id);
    setMessage(preset.message);
    setFadeKey((key) => key + 1);
    setNotice(`Preset added: ${preset.label}`);
  };

  useEffect(() => {
    if (!autoDemo || motionAllowed !== true || presets.length < 2) return undefined;
    const picks = presets.slice(1, 3);
    timersRef.current = picks.map((preset, index) =>
      window.setTimeout(() => applyPreset(preset), 520 + index * 760),
    );
    return stopAuto;
    // The demo sequence intentionally runs once with the presets supplied on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoDemo, motionAllowed]);

  useEffect(() => stopAuto, []);

  if (!presets.length) return null;

  return (
    <section
      ref={rootRef}
      className={`mps ${className}`.trim()}
      data-motion={motionAllowed === false ? "still" : "move"}
      aria-label="Message presets"
      onKeyDownCapture={stopAuto}
      onPointerDownCapture={stopAuto}
    >
      <div className="mps-card">
        <div className="mps-head">
          <div>
            <span className="mps-kicker">Quick message</span>
            <h2 className="mps-title">Ask before you come in</h2>
          </div>
          <span className="mps-phone">{phoneDisplay}</span>
        </div>

        <div className="mps-chips" role="group" aria-label="Message presets">
          {presets.slice(0, 3).map((preset) => (
            <button
              aria-pressed={activeId === preset.id}
              className="mps-chip"
              data-active={activeId === preset.id}
              key={preset.id}
              onClick={() => applyPreset(preset)}
              type="button"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <label className="mps-field">
          <span>Message</span>
          <span className="mps-fade" key={fadeKey}>
            <textarea
              autoComplete="off"
              maxLength={140}
              name="quick-message"
              onChange={(event) => {
                setMessage(event.target.value);
                setActiveId("");
              }}
              rows={2}
              value={message}
            />
          </span>
        </label>

        <div className="mps-linkbox" id="composed-link">
          <div className="mps-linkhead">
            <span>Click-to-chat link</span>
            <a
              href={chatUrl}
              onClick={(event) => {
                if (!preventNavigation) return;
                event.preventDefault();
                setNotice("Link composed. Nothing was sent.");
              }}
              rel="noreferrer"
              target="_blank"
            >
              Open chat
            </a>
          </div>
          <p className="mps-url" translate="no">{chatUrl.replace(/^https:\/\//, "")}</p>
        </div>

        <p className="mps-status" role="status">{notice}</p>
      </div>
    </section>
  );
}
