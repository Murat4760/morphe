"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import "./service-duration-builder.css";

export type DurationService = {
  id: string;
  name: string;
  minutes: number;
  price: number;
};

export type FreeGap = {
  id: string;
  start: number;
  end: number;
};

export type ServiceDurationBuilderHandle = {
  toggleService: (id: string) => void;
};

export type ServiceDurationBuilderProps = {
  services?: DurationService[];
  gaps?: FreeGap[];
  initialSelectedIds?: string[];
  dayLabel?: string;
  currency?: string;
  locale?: string;
  reducedMotion?: boolean;
  className?: string;
};

const fallbackServices: DurationService[] = [
  { id: "cut", name: "Cut", minutes: 45, price: 28 },
  { id: "beard", name: "Beard", minutes: 20, price: 12 },
  { id: "wash", name: "Wash", minutes: 15, price: 8 },
];

const fallbackGaps: FreeGap[] = [
  { id: "morning-first", start: 9 * 60, end: 10 * 60 + 15 },
  { id: "morning-second", start: 10 * 60 + 30, end: 11 * 60 + 15 },
  { id: "afternoon", start: 13 * 60, end: 15 * 60 },
  { id: "late", start: 16 * 60, end: 16 * 60 + 30 },
];

function minutesFromTime(minutes: number) {
  return new Date(2020, 0, 1, Math.floor(minutes / 60), minutes % 60);
}

function durationText(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
}

function useSystemReducedMotion(enabled: boolean) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [enabled]);

  return enabled ? reduced : false;
}

const ServiceDurationBuilder = forwardRef<ServiceDurationBuilderHandle, ServiceDurationBuilderProps>(
  function ServiceDurationBuilder(
    {
      services = fallbackServices,
      gaps = fallbackGaps,
      initialSelectedIds = ["cut"],
      dayLabel = "Today",
      currency = "EUR",
      locale = "en-GB",
      reducedMotion,
      className = "",
    },
    ref,
  ) {
    const [selectedIds, setSelectedIds] = useState<string[]>(() =>
      initialSelectedIds.filter((id) => services.some((service) => service.id === id)),
    );
    const systemReduced = useSystemReducedMotion(reducedMotion === undefined);
    const motionReduced = reducedMotion ?? systemReduced;
    const selectedServices = services.filter((service) => selectedIds.includes(service.id));
    const totalMinutes = selectedServices.reduce((sum, service) => sum + Math.max(0, service.minutes), 0);
    const totalPrice = selectedServices.reduce((sum, service) => sum + Math.max(0, service.price), 0);
    const eligible = useMemo(
      () =>
        totalMinutes > 0
          ? gaps.filter((gap) => gap.end - gap.start >= totalMinutes).sort((a, b) => a.start - b.start)
          : [],
      [gaps, totalMinutes],
    );
    const [shownGaps, setShownGaps] = useState<FreeGap[]>(eligible);
    const [leavingIds, setLeavingIds] = useState<ReadonlySet<string>>(new Set());
    const shownRef = useRef(shownGaps);
    shownRef.current = shownGaps;

    const timeFormatter = useMemo(
      () => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
      [locale],
    );
    const money = useMemo(
      () => new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }),
      [currency, locale],
    );

    const starts = gaps.map((gap) => gap.start);
    const ends = gaps.map((gap) => gap.end);
    const dayStart = starts.length ? Math.min(...starts) : 0;
    const dayEnd = ends.length ? Math.max(...ends) : dayStart + 1;
    const dayLength = Math.max(1, dayEnd - dayStart);
    const eligibleKey = eligible.map((gap) => gap.id).join("|");

    useEffect(() => {
      const current = shownRef.current;
      const currentKey = current.filter((gap) => eligible.some((next) => next.id === gap.id)).map((gap) => gap.id).join("|");
      const leaving = current.filter((gap) => !eligible.some((next) => next.id === gap.id));
      const same = currentKey === eligibleKey && leaving.length === 0;
      if (same) return undefined;

      if (motionReduced || leaving.length === 0) {
        setLeavingIds(new Set());
        setShownGaps(eligible);
        return undefined;
      }

      const leavingIdSet = new Set(leaving.map((gap) => gap.id));
      setLeavingIds(leavingIdSet);
      const merged = [...eligible, ...leaving].sort((a, b) => a.start - b.start);
      setShownGaps(merged);
      const timer = window.setTimeout(() => {
        setLeavingIds(new Set());
        setShownGaps(eligible);
      }, 190);
      return () => window.clearTimeout(timer);
    }, [eligible, eligibleKey, motionReduced]);

    const toggleService = useCallback((id: string) => {
      setSelectedIds((current) =>
        current.includes(id) ? current.filter((selected) => selected !== id) : [...current, id],
      );
    }, []);

    useImperativeHandle(ref, () => ({ toggleService }), [toggleService]);

    const formatTime = (minutes: number) => timeFormatter.format(minutesFromTime(minutes));
    const formatRange = (gap: FreeGap) => `${formatTime(gap.start)}–${formatTime(gap.end)}`;

    return (
      <section
        className={`sdb${reducedMotion ? " sdb--reduced" : ""}${className ? ` ${className}` : ""}`}
        aria-label="Service duration builder"
      >
        <div className="sdb__card">
          <div className="sdb__services" aria-label="Services">
            {services.map((service) => {
              const selected = selectedIds.includes(service.id);
              return (
                <button
                  aria-pressed={selected}
                  className="sdb__service"
                  key={service.id}
                  onClick={() => toggleService(service.id)}
                  type="button"
                >
                  <span className="sdb__service-name">{service.name}</span>
                  <span className="sdb__service-meta">
                    {service.minutes} min · {money.format(service.price)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="sdb__summary" aria-live="polite">
            <strong>{totalMinutes ? durationText(totalMinutes) : "No services"}</strong>
            <span>{totalMinutes ? `${money.format(totalPrice)} · ${selectedServices.length} selected` : "Choose services"}</span>
          </div>

          <div className="sdb__day">
            <div className="sdb__scale" aria-hidden="true">
              <span>{formatTime(dayStart)}</span>
              <span>{dayLabel}</span>
              <span>{formatTime(dayEnd)}</span>
            </div>
            {totalMinutes === 0 ? (
              <p className="sdb__empty">Add services to see the gaps that fit.</p>
            ) : shownGaps.length === 0 ? (
              <p className="sdb__empty">No free gap is long enough for this combination.</p>
            ) : (
              <ul className="sdb__gaps" aria-label="Free gaps long enough for the selected services">
                {shownGaps.map((gap) => {
                  const leaving = leavingIds.has(gap.id);
                  const left = ((gap.start - dayStart) / dayLength) * 100;
                  const width = ((gap.end - gap.start) / dayLength) * 100;
                  const minutes = gap.end - gap.start;
                  const compact = width < 20;
                  return (
                    <li
                      className={`sdb__gap${leaving ? " is-leaving" : ""}`}
                      data-compact={compact ? "true" : "false"}
                      key={gap.id}
                      style={
                        {
                          "--gap-left": `${left}%`,
                          "--gap-width": `${width}%`,
                        } as CSSProperties
                      }
                    >
                      <span className="sdb__visually-hidden">
                        {formatRange(gap)}, {durationText(minutes)} free
                      </span>
                      <strong aria-hidden="true" className="sdb__range">
                        {formatRange(gap)}
                      </strong>
                      <strong aria-hidden="true" className="sdb__compact">
                        {formatTime(gap.start)}
                      </strong>
                      <span aria-hidden="true" className="sdb__duration-full">
                        {durationText(minutes)} free
                      </span>
                      <span aria-hidden="true" className="sdb__duration-compact">
                        {minutes} min free
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>
    );
  },
);

export default ServiceDurationBuilder;
