"use client";

import { useId, useState, type ChangeEvent } from "react";

import "./doneness-guide.css";

export type DonenessStep = {
  name: string;
  colour: string;
  feel: string;
};

type DonenessGuideProps = {
  title?: string;
  steps?: DonenessStep[];
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  className?: string;
};

const defaultSteps: DonenessStep[] = [
  { name: "Rare", colour: "Deep red centre", feel: "Very soft press" },
  { name: "Medium rare", colour: "Red centre", feel: "Soft press" },
  { name: "Medium", colour: "Pink centre", feel: "Gentle spring" },
  { name: "Medium well", colour: "Light pink centre", feel: "Firm spring" },
  { name: "Well done", colour: "Brown centre", feel: "Firm press" },
];

const tones = [
  { centre: "#8f1f2a", highlight: "#c94750", marble: "#e08083" },
  { centre: "#ad343d", highlight: "#d76567", marble: "#e99a92" },
  { centre: "#c97870", highlight: "#e19b8f", marble: "#edb4a5" },
  { centre: "#ad7662", highlight: "#cb9579", marble: "#dfae8e" },
  { centre: "#73503d", highlight: "#986b4f", marble: "#b58362" },
];

function normalise(value: number, count: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(count - 1, Math.max(0, Math.round(value)));
}

export default function DonenessGuide({
  title = "Steak guide",
  steps = defaultSteps,
  value,
  defaultValue = 1,
  onValueChange,
  className = "",
}: DonenessGuideProps) {
  const scale = steps.length ? steps : defaultSteps;
  const inputId = useId();
  const descriptionId = `${inputId}-description`;
  const [innerValue, setInnerValue] = useState(() => normalise(defaultValue, scale.length));
  const currentIndex = normalise(value ?? innerValue, scale.length);
  const current = scale[currentIndex];

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const next = normalise(Number(event.target.value), scale.length);
    if (value === undefined) setInnerValue(next);
    onValueChange?.(next);
  };

  return (
    <section className={["dng", className].filter(Boolean).join(" ")} aria-label={title}>
      <div className="dng-card">
        <div className="dng-top">
          <div className="dng-visual" aria-hidden="true">
            <svg viewBox="0 0 180 116" role="img" focusable="false">
              <ellipse cx="90" cy="68" rx="79" ry="43" fill="var(--color-paper, #eef0ec)" />
              <ellipse cx="90" cy="68" rx="74" ry="38" fill="none" stroke="var(--color-rail, #c9cec8)" strokeWidth="1.5" />
              <path
                d="M36 57C34 38 51 23 78 19C109 14 143 29 150 53C157 77 135 96 101 100C70 104 41 88 36 57Z"
                fill="#4c2e27"
              />
              <path
                d="M43 58C42 42 56 30 80 26C107 22 135 34 141 54C146 73 128 89 99 92C72 95 48 82 43 58Z"
                fill="#e3cfae"
              />
              <path
                d="M50 58C49 46 61 36 82 33C105 30 127 40 132 55C136 70 120 82 97 85C76 87 54 77 50 58Z"
                fill="#653a31"
              />
              {scale.map((step, index) => {
                const tone = tones[index % tones.length];
                return (
                  <g
                    key={step.name}
                    className="dng-step-layer"
                    data-active={index === currentIndex ? "true" : "false"}
                  >
                    <path
                      d="M53 58C52 48 63 40 83 37C104 34 123 42 128 55C132 68 118 79 97 82C78 84 57 75 53 58Z"
                      fill={tone.centre}
                    />
                    <path
                      d="M63 52C72 45 91 43 107 48"
                      fill="none"
                      stroke={tone.marble}
                      strokeLinecap="round"
                      strokeWidth="3"
                      opacity="0.72"
                    />
                    <path
                      d="M68 67C82 73 102 72 116 63"
                      fill="none"
                      stroke={tone.highlight}
                      strokeLinecap="round"
                      strokeWidth="4"
                      opacity="0.55"
                    />
                    <path
                      d="M82 57C89 54 99 55 105 59"
                      fill="none"
                      stroke={tone.marble}
                      strokeLinecap="round"
                      strokeWidth="2"
                      opacity="0.65"
                    />
                  </g>
                );
              })}
              <path
                d="M41 51C47 35 62 26 82 23"
                fill="none"
                stroke="#6b4436"
                strokeLinecap="round"
                strokeWidth="4"
                opacity="0.65"
              />
              <g fill="#2f1e1a" opacity="0.48">
                <circle cx="51" cy="43" r="1.5" />
                <circle cx="137" cy="51" r="1.4" />
                <circle cx="122" cy="87" r="1.3" />
                <circle cx="61" cy="84" r="1.2" />
              </g>
            </svg>
          </div>
          <div className="dng-copy">
            <p className="dng-title">{title}</p>
            <h2 key={current.name} className="dng-name dng-text-swap">
              {current.name}
            </h2>
            <p key={`${current.colour}-${current.feel}`} id={descriptionId} className="dng-description dng-text-swap">
              <span>{current.colour}</span>
              <span>{current.feel}</span>
            </p>
          </div>
        </div>
        <div className="dng-control">
          <div className="dng-control-head">
            <label htmlFor={inputId}>Choose doneness</label>
            <span>
              {currentIndex + 1} of {scale.length}
            </span>
          </div>
          <input
            id={inputId}
            className="dng-input"
            type="range"
            min="0"
            max={scale.length - 1}
            step="1"
            value={currentIndex}
            aria-valuetext={`${current.name}, ${current.colour}, ${current.feel}`}
            aria-describedby={descriptionId}
            onChange={choose}
          />
          <div className="dng-scale" style={{ gridTemplateColumns: `repeat(${scale.length}, minmax(0, 1fr))` }}>
            {scale.map((step, index) => (
              <span key={step.name} data-active={index === currentIndex ? "true" : "false"}>
                {step.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
