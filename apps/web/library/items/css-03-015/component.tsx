"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { setupFlagPicker, type FlagPickerApi } from "./wave-flag-picker";
import "./wave-flag-picker.css";

export interface LanguagePennantOption {
  value: string;
  name: ReactNode;
  detail: ReactNode;
  flag: ReactNode;
  lang?: string;
}

export interface LanguagePennantsProps {
  label: string;
  options: LanguagePennantOption[];
  defaultValue?: string;
  wind?: boolean;
  className?: string;
  describedBy?: string;
  onChange?: (value: string) => void;
}

export default function LanguagePennants({
  label,
  options,
  defaultValue,
  wind,
  className,
  describedBy,
  onChange,
}: LanguagePennantsProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const apiRef = useRef<FlagPickerApi | null>(null);
  const changeRef = useRef(onChange);
  const selectedValue = defaultValue ?? options[0]?.value;

  useEffect(() => {
    changeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const api = setupFlagPicker(list);
    apiRef.current = api;
    const handleChange = (event: Event) => {
      const detail = (event as CustomEvent<{ option?: HTMLElement }>).detail;
      const value = detail?.option?.dataset.site;
      if (value) changeRef.current?.(value);
    };
    list.addEventListener("change", handleChange);
    return () => {
      list.removeEventListener("change", handleChange);
      api.destroy();
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (wind === undefined) return;
    if (wind) apiRef.current?.play();
    else apiRef.current?.pause();
  }, [wind]);

  return (
    <ul
      aria-describedby={describedBy}
      aria-label={label}
      className={className ? `flag-picker ${className}` : "flag-picker"}
      ref={listRef}
      role="listbox"
    >
      {options.map((option) => (
        <li
          aria-selected={option.value === selectedValue ? "true" : "false"}
          data-site={option.value}
          key={option.value}
          role="option"
        >
          <span className="fp-flag">{option.flag}</span>
          <span className="fp-text">
            <span className="fp-name" lang={option.lang}>{option.name}</span>
            <span className="fp-where">{option.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
