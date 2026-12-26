"use client";

import { useEffect as usePassiveEffect, useId, useLayoutEffect, useState } from "react";

import "./story-length-switch.css";

export type StoryVersion = {
  id: string;
  label: string;
  readingTime: string;
  text: string;
};

type StoryLengthSwitchProps = {
  eyebrow?: string;
  title: string;
  versions: StoryVersion[];
  selectedVersion?: string;
  defaultSelectedVersion?: string;
  onSelectedVersionChange?: (id: string) => void;
  className?: string;
};

const useIsomorphicLayoutEffect = typeof window === "undefined" ? usePassiveEffect : useLayoutEffect;

export default function StoryLengthSwitch({
  eyebrow,
  title,
  versions,
  selectedVersion,
  defaultSelectedVersion,
  onSelectedVersionChange,
  className = "",
}: StoryLengthSwitchProps) {
  const groupName = useId();
  const firstVersion = versions[0]?.id ?? "";
  const [innerSelected, setInnerSelected] = useState(defaultSelectedVersion ?? firstVersion);
  const selected = selectedVersion ?? innerSelected;
  const active = versions.find((version) => version.id === selected) ?? versions[0];
  const [transition, setTransition] = useState({
    current: active?.id ?? "",
    outgoing: null as string | null,
    version: 0,
  });

  useIsomorphicLayoutEffect(() => {
    const next = active?.id ?? "";
    setTransition((state) =>
      next === state.current
        ? state
        : {
            current: next,
            outgoing: state.current,
            version: state.version + 1,
          },
    );
  }, [active?.id]);

  if (!active) {
    return (
      <section className={`story-length-switch ${className}`.trim()} aria-label={title}>
        <div className="story-length-switch__shell story-length-switch__empty">No story text is available.</div>
      </section>
    );
  }

  const choose = (id: string) => {
    if (selectedVersion === undefined) setInnerSelected(id);
    onSelectedVersionChange?.(id);
  };

  const current = versions.find((version) => version.id === transition.current) ?? active;
  const outgoing = versions.find((version) => version.id === transition.outgoing) ?? null;
  const finish = () => {
    setTransition((state) => (state.outgoing === null ? state : { ...state, outgoing: null }));
  };

  return (
    <section className={`story-length-switch ${className}`.trim()} aria-labelledby={`${groupName}-title`}>
      <div className="story-length-switch__shell">
        <header className="story-length-switch__head">
          <div>
            {eyebrow && <p className="story-length-switch__eyebrow">{eyebrow}</p>}
            <h2 id={`${groupName}-title`} className="story-length-switch__title">
              {title}
            </h2>
          </div>
          <span className="story-length-switch__active-time">{active.readingTime}</span>
        </header>

        <fieldset className="story-length-switch__choices">
          <legend>Choose story length</legend>
          <div className="story-length-switch__choice-grid">
            {versions.map((version) => {
              const checked = version.id === active.id;
              return (
                <label className="story-length-switch__choice" data-checked={checked} key={version.id}>
                  <input
                    type="radio"
                    name={groupName}
                    value={version.id}
                    checked={checked}
                    onChange={() => choose(version.id)}
                  />
                  <span className="story-length-switch__choice-box">
                    <span className="story-length-switch__choice-label">{version.label}</span>
                    <span className="story-length-switch__choice-time">{version.readingTime}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="story-length-switch__stage">
          {outgoing && (
            <div className="story-length-switch__text story-length-switch__text--out" aria-hidden="true">
              <p>{outgoing.text}</p>
            </div>
          )}
          <div className="story-length-switch__text story-length-switch__text--in" key={`${current.id}-${transition.version}`} onAnimationEnd={finish}>
            <p>{current.text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
