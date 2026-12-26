"use client";

import { useEffect, useMemo, useState } from "react";

import "./languages-spoken-row.css";

export type SpokenLanguage = {
  code: string;
  name: string;
  days: number[];
  note?: string;
};

type LanguagesSpokenRowProps = {
  languages: SpokenLanguage[];
  currentDay?: number;
  locale?: string;
  title?: string;
  className?: string;
};

const weekOrder = [1, 2, 3, 4, 5, 6, 0];

function validDay(day: number) {
  return Number.isInteger(day) && day >= 0 && day <= 6;
}

function orderedUniqueDays(days: number[]) {
  return weekOrder.filter((day) => days.includes(day));
}

function dayName(day: number, locale: string, style: "short" | "long") {
  return new Intl.DateTimeFormat(locale, { weekday: style, timeZone: "UTC" }).format(
    new Date(Date.UTC(2024, 0, 7 + day)),
  );
}

function useDeviceDay(fixedDay?: number) {
  const [deviceDay, setDeviceDay] = useState<number | null>(null);

  useEffect(() => {
    if (fixedDay !== undefined) return undefined;
    setDeviceDay(new Date().getDay());
    const timer = window.setInterval(() => setDeviceDay(new Date().getDay()), 60_000);
    return () => window.clearInterval(timer);
  }, [fixedDay]);

  return validDay(fixedDay ?? -1) ? fixedDay ?? null : deviceDay;
}

export default function LanguagesSpokenRow({
  languages,
  currentDay,
  locale = "en-GB",
  title = "Languages spoken",
  className = "",
}: LanguagesSpokenRowProps) {
  const today = useDeviceDay(currentDay);

  const rows = useMemo(() => {
    return languages
      .map((language, index) => {
        const days = orderedUniqueDays(language.days.filter(validDay));
        return {
          ...language,
          index,
          days,
          inToday: today !== null && days.includes(today),
          longDays: days.length === 7 ? "every day" : days.map((day) => dayName(day, locale, "long")).join(", "),
        };
      })
      .sort((a, b) => Number(b.inToday) - Number(a.inToday) || a.index - b.index);
  }, [languages, locale, today]);

  return (
    <section className={`lsr ${className}`.trim()} aria-label={title}>
      <div className="lsr-card">
        <div className="lsr-head">
          <div className="lsr-heading">
            <h2>{title}</h2>
            <p>Team members in by day</p>
          </div>
          {today !== null && (
            <p className="lsr-today">
              Today is <strong>{dayName(today, locale, "long")}</strong>
            </p>
          )}
        </div>

        {rows.length ? (
          <ul className="lsr-list">
            {rows.map((language) => (
              <li className="lsr-language" data-today={language.inToday ? "true" : "false"} key={`${language.code}-${language.name}`}>
                <div className="lsr-language-top">
                  <bdi className="lsr-name" lang={language.code} dir="auto">
                    {language.name}
                  </bdi>
                  {language.inToday && <span className="lsr-in-today">in today</span>}
                </div>
                <p className="lsr-days" aria-label={`Available ${language.longDays}`}>
                  {language.days.length === 7 ? (
                    <span className="lsr-day" data-today={today !== null ? "true" : "false"}>every day</span>
                  ) : (
                    language.days.map((day, index) => (
                      <span className="lsr-day" data-today={day === today ? "true" : "false"} key={day}>
                        {index ? ", " : ""}
                        {dayName(day, locale, "short")}
                      </span>
                    ))
                  )}
                </p>
                {language.note && <p className="lsr-note">{language.note}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="lsr-empty">No language days are published.</p>
        )}
      </div>
    </section>
  );
}
