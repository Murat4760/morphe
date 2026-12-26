"use client";

import { useEffect as usePassiveEffect, useId, useLayoutEffect, useMemo, useState } from "react";

import "./substitution-prompt.css";

export type SubstitutionOption = {
  id: string;
  label: string;
  detail: string;
  totalDelta: number;
};

type SubstitutionPromptProps = {
  dishName: string;
  dishImageSrc?: string;
  dishImageAlt?: string;
  orderTotal: number;
  options: SubstitutionOption[];
  selectedOption?: string | null;
  defaultSelectedOption?: string | null;
  onSelectedOptionChange?: (id: string | null) => void;
  currency?: string;
  locale?: string;
  className?: string;
};

const useIsomorphicLayoutEffect = typeof window === "undefined" ? usePassiveEffect : useLayoutEffect;

function useMoney(locale: string, currency: string) {
  return useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
      }),
    [locale, currency],
  );
}

function RollingMoney({ value, format }: { value: number; format: Intl.NumberFormat }) {
  const [roll, setRoll] = useState({ current: value, outgoing: null as number | null, version: 0 });

  useIsomorphicLayoutEffect(() => {
    setRoll((state) =>
      value === state.current
        ? state
        : {
            current: value,
            outgoing: state.current,
            version: state.version + 1,
          },
    );
  }, [value]);

  const finish = () => {
    setRoll((state) => (state.outgoing === null ? state : { ...state, outgoing: null }));
  };

  return (
    <span className="substitution-prompt__money-roll" data-rolling={roll.outgoing !== null}>
      {roll.outgoing !== null && (
        <span className="substitution-prompt__money substitution-prompt__money--out" aria-hidden="true">
          {format.format(roll.outgoing / 100)}
        </span>
      )}
      <span className="substitution-prompt__money substitution-prompt__money--in" key={`${roll.current}-${roll.version}`} onAnimationEnd={finish}>
        {format.format(roll.current / 100)}
      </span>
    </span>
  );
}

export default function SubstitutionPrompt({
  dishName,
  dishImageSrc,
  dishImageAlt = "",
  orderTotal,
  options,
  selectedOption,
  defaultSelectedOption = null,
  onSelectedOptionChange,
  currency = "GBP",
  locale = "en-GB",
  className = "",
}: SubstitutionPromptProps) {
  const money = useMoney(locale, currency);
  const groupName = useId();
  const [innerSelected, setInnerSelected] = useState<string | null>(defaultSelectedOption);
  const selected = selectedOption === undefined ? innerSelected : selectedOption;
  const activeOption = options.find((option) => option.id === selected) ?? null;
  const total = orderTotal + (activeOption?.totalDelta ?? 0);

  const choose = (id: string) => {
    if (selectedOption === undefined) setInnerSelected(id);
    onSelectedOptionChange?.(id);
  };

  const signedDelta = (delta: number) => {
    if (!delta) return money.format(0);
    const sign = delta > 0 ? "+" : "−";
    return `${sign}${money.format(Math.abs(delta) / 100)}`;
  };

  return (
    <section className={`substitution-prompt ${className}`.trim()} aria-label="Substitution choice">
      <div className="substitution-prompt__shell">
        <header className="substitution-prompt__alert">
          {dishImageSrc && (
            <img className="substitution-prompt__photo" src={dishImageSrc} alt={dishImageAlt} width={1200} height={900} draggable={false} />
          )}
          <div className="substitution-prompt__alert-copy">
            <p>Order update</p>
            <h2>{dishName} has run out</h2>
          </div>
          <output className="substitution-prompt__total" aria-live="polite">
            <span>Total</span>
            <span className="substitution-prompt__sr-only">Order total {money.format(total / 100)}</span>
            <span aria-hidden="true">
              <RollingMoney value={total} format={money} />
            </span>
          </output>
        </header>

        <fieldset className="substitution-prompt__options">
          <legend>Choose what happens to the dish</legend>
          <div className="substitution-prompt__option-list">
            {options.map((option) => {
              const checked = option.id === selected;
              return (
                <label className="substitution-prompt__option" data-checked={checked} key={option.id}>
                  <input
                    type="radio"
                    name={groupName}
                    value={option.id}
                    checked={checked}
                    onChange={() => choose(option.id)}
                  />
                  <span className="substitution-prompt__radio" aria-hidden="true" />
                  <span className="substitution-prompt__option-copy">
                    <span className="substitution-prompt__option-label">{option.label}</span>
                    <span className="substitution-prompt__option-detail">{option.detail}</span>
                  </span>
                  <span className="substitution-prompt__delta">{signedDelta(option.totalDelta)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>
    </section>
  );
}
