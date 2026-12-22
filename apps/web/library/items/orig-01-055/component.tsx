"use client";

import { useEffect, useMemo, useState } from "react";

import "./language-suggestion-bar.css";

type LanguageSuggestionBarProps = {
  pageLanguage: string;
  offerLanguage: string;
  offerLanguageName?: string;
  browserLanguages?: readonly string[];
  message?: string;
  rememberKey?: string;
  switchHref?: string;
  onSwitch?: (language: string) => void;
  onDismiss?: () => void;
  className?: string;
};

function primaryLanguage(tag: string) {
  return tag.trim().toLowerCase().split("-")[0];
}

function includesPageLanguage(languages: readonly string[], pageLanguage: string) {
  const wanted = primaryLanguage(pageLanguage);
  return languages.some((language) => primaryLanguage(language) === wanted);
}

function readStoredChoice(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStoredChoice(key: string, value: "accepted" | "dismissed") {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    return;
  }
}

export default function LanguageSuggestionBar({
  pageLanguage,
  offerLanguage,
  offerLanguageName = "English",
  browserLanguages,
  message,
  rememberKey,
  switchHref,
  onSwitch,
  onDismiss,
  className = "",
}: LanguageSuggestionBarProps) {
  const [visible, setVisible] = useState(false);
  const key = rememberKey ?? `morphe-language-suggestion:${pageLanguage}:${offerLanguage}`;
  const text = message ?? `This page is also in ${offerLanguageName}`;
  const browserKey = useMemo(() => browserLanguages?.join("\n") ?? null, [browserLanguages]);

  useEffect(() => {
    const languages = browserKey !== null
      ? browserKey.split("\n")
      : window.navigator.languages?.length
        ? window.navigator.languages
        : [window.navigator.language];
    const shouldOffer = primaryLanguage(pageLanguage) !== primaryLanguage(offerLanguage)
      && !includesPageLanguage(languages, pageLanguage);
    setVisible(shouldOffer && readStoredChoice(key) === null);
  }, [browserKey, key, offerLanguage, pageLanguage]);

  if (!visible) return null;

  const accept = () => {
    writeStoredChoice(key, "accepted");
    setVisible(false);
    onSwitch?.(offerLanguage);
  };

  const dismiss = () => {
    writeStoredChoice(key, "dismissed");
    setVisible(false);
    onDismiss?.();
  };

  const action = switchHref ? (
    <a className="language-suggestion-bar__switch" href={switchHref} hrefLang={offerLanguage} onClick={accept}>
      Switch
    </a>
  ) : (
    <button type="button" className="language-suggestion-bar__switch" onClick={accept}>
      Switch
    </button>
  );

  return (
    <section className={`language-suggestion-bar ${className}`.trim()} aria-label="Language suggestion">
      <p className="language-suggestion-bar__message">{text}</p>
      <div className="language-suggestion-bar__actions">
        {action}
        <button type="button" className="language-suggestion-bar__dismiss" onClick={dismiss}>
          Dismiss
        </button>
      </div>
    </section>
  );
}
