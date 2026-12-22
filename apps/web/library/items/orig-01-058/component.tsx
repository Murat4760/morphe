"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./add-to-calendar-menu.css";

export type CalendarEventDetails = {
  title: string;
  start: string;
  end: string;
  location: string;
  description?: string;
  phone?: string;
};

export type CalendarProviderLink = {
  label: string;
  href: string;
};

export type AddToCalendarMenuProps = {
  event?: CalendarEventDetails;
  providerLinks?: CalendarProviderLink[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

const fallbackEvent: CalendarEventDetails = {
  title: "Friday dinner booking",
  start: "2026-01-09T19:00:00",
  end: "2026-01-09T21:00:00",
  location: "12 Harbour Lane",
  description: "Table for two. Ask for the quiet corner.",
  phone: "020 7946 0018",
};

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function parseLocal(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function two(value: number) {
  return String(value).padStart(2, "0");
}

function localIcsDate(value: string) {
  const date = parseLocal(value);
  if (!date) return "19700101T000000";
  return `${date.getFullYear()}${two(date.getMonth() + 1)}${two(date.getDate())}T${two(date.getHours())}${two(date.getMinutes())}${two(date.getSeconds())}`;
}

function utcIcsDate(date: Date) {
  return `${date.getUTCFullYear()}${two(date.getUTCMonth() + 1)}${two(date.getUTCDate())}T${two(date.getUTCHours())}${two(date.getUTCMinutes())}${two(date.getUTCSeconds())}Z`;
}

function escapeIcs(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

function foldIcsLine(line: string) {
  const encoder = new TextEncoder();
  const chunks: string[] = [];
  let current = "";
  let length = 0;
  for (const char of line) {
    const allowance = chunks.length ? 74 : 75;
    const size = encoder.encode(char).length;
    if (length + size > allowance && current) {
      chunks.push(current);
      current = char;
      length = size;
    } else {
      current += char;
      length += size;
    }
  }
  chunks.push(current);
  return chunks.join("\r\n ");
}

function slugify(value: string) {
  const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "booking";
}

export function eventPlainText(event: CalendarEventDetails) {
  const start = parseLocal(event.start);
  const end = parseLocal(event.end);
  const when = start && end ? `${dayFormat.format(start)}, ${timeFormat.format(start)} to ${timeFormat.format(end)}` : "Time to be confirmed";
  return [event.title, when, event.location, event.phone ? `Phone: ${event.phone}` : "", event.description ?? ""]
    .filter(Boolean)
    .join("\n");
}

export function buildCalendarFile(event: CalendarEventDetails) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Morphe//Add to Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${slugify(event.title)}-${localIcsDate(event.start)}@calendar.local`,
    `DTSTAMP:${utcIcsDate(new Date())}`,
    `DTSTART:${localIcsDate(event.start)}`,
    `DTEND:${localIcsDate(event.end)}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `LOCATION:${escapeIcs(event.location)}`,
    `DESCRIPTION:${escapeIcs(eventPlainText(event))}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}

function copyWithLegacyField(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.insetInlineStart = "-9999px";
  document.body.append(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  area.remove();
  return copied;
}

export default function AddToCalendarMenu({
  event = fallbackEvent,
  providerLinks = [],
  open,
  defaultOpen = false,
  onOpenChange,
  className = "",
}: AddToCalendarMenuProps) {
  const baseId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const fallbackTextRef = useRef<HTMLTextAreaElement>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const pendingFocusIndexRef = useRef<number | null>(null);
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const [status, setStatus] = useState("Builds a file on this device.");
  const [copyText, setCopyText] = useState<string | null>(null);
  const controlled = open !== undefined;
  const isOpen = controlled ? Boolean(open) : innerOpen;

  const changeOpen = useCallback(
    (next: boolean) => {
      if (!controlled) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );

  const rememberItem = (index: number) => (node: HTMLElement | null) => {
    itemRefs.current[index] = node;
  };

  const focusItem = useCallback((index: number) => {
    const items = itemRefs.current.filter((node): node is HTMLElement => Boolean(node));
    if (!items.length) return;
    const clamped = (index + items.length) % items.length;
    items[clamped]?.focus();
  }, []);

  const openAndFocus = (index = 0) => {
    pendingFocusIndexRef.current = index;
    changeOpen(true);
  };

  useEffect(() => {
    if (!isOpen || pendingFocusIndexRef.current === null) return undefined;
    const frame = window.requestAnimationFrame(() => {
      if (pendingFocusIndexRef.current !== null) {
        focusItem(pendingFocusIndexRef.current);
        pendingFocusIndexRef.current = null;
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, focusItem]);

  const closeMenu = (restoreFocus = true) => {
    changeOpen(false);
    if (restoreFocus) window.requestAnimationFrame(() => triggerRef.current?.focus());
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const onPointerDown = (pointerEvent: PointerEvent) => {
      if (rootRef.current?.contains(pointerEvent.target as Node)) return;
      changeOpen(false);
      window.requestAnimationFrame(() => {
        const active = document.activeElement;
        if (active instanceof HTMLElement && active !== triggerRef.current && rootRef.current?.contains(active)) triggerRef.current?.focus();
      });
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen, changeOpen]);

  const downloadFile = () => {
    try {
      const file = buildCalendarFile(event);
      const blob = new Blob([file], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${slugify(event.title)}.ics`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setCopyText(null);
      setStatus("Calendar file downloaded.");
    } catch {
      setStatus("The calendar file could not be made.");
    }
    closeMenu();
  };

  const copyDetails = async () => {
    const text = eventPlainText(event);
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      } else {
        copied = copyWithLegacyField(text);
      }
    } catch {
      copied = copyWithLegacyField(text);
    }
    if (copied) {
      setCopyText(null);
      setStatus("Booking details copied.");
    } else {
      setCopyText(text);
      setStatus("Copy unavailable. Select the details below.");
      window.requestAnimationFrame(() => {
        fallbackTextRef.current?.focus();
        fallbackTextRef.current?.select();
      });
    }
    closeMenu(copied);
  };

  const moveWithinMenu = (key: string, currentIndex: number) => {
    const count = itemRefs.current.filter(Boolean).length;
    if (!count) return false;
    if (key === "ArrowDown" || key === "ArrowRight") focusItem(currentIndex + 1);
    else if (key === "ArrowUp" || key === "ArrowLeft") focusItem(currentIndex - 1);
    else if (key === "Home") focusItem(0);
    else if (key === "End") focusItem(count - 1);
    else return false;
    return true;
  };

  const menuKeyDown = (keyEvent: KeyboardEvent<HTMLElement>, index: number) => {
    if (keyEvent.key === "Escape") {
      keyEvent.preventDefault();
      closeMenu();
    } else if (keyEvent.key === "Tab") {
      changeOpen(false);
    } else if (moveWithinMenu(keyEvent.key, index)) {
      keyEvent.preventDefault();
    }
  };

  const start = parseLocal(event.start);
  const end = parseLocal(event.end);

  return (
    <section
      className={`atc ${className}`}
      aria-label="Add booking to calendar"
      onBlur={(blurEvent) => {
        if (!blurEvent.currentTarget.contains(blurEvent.relatedTarget as Node | null)) changeOpen(false);
      }}
      ref={rootRef}
    >
      <div className="atc-card">
        <div className="atc-head">
          <div className="atc-heading">
            <p className="atc-kicker">Booking</p>
            <h2 className="atc-title">{event.title}</h2>
          </div>
          <p className="atc-date">{start ? dayFormat.format(start) : "Date pending"}</p>
        </div>

        <dl className="atc-details">
          <div>
            <dt>Time</dt>
            <dd>{start && end ? `${timeFormat.format(start)}–${timeFormat.format(end)}` : "To be confirmed"}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{event.phone ?? "Not given"}</dd>
          </div>
          <div className="atc-wide">
            <dt>Where</dt>
            <dd>{event.location}</dd>
          </div>
        </dl>

        <div className="atc-action-row">
          <button
            aria-controls={`${baseId}-menu`}
            aria-expanded={isOpen}
            aria-haspopup="menu"
            className="atc-trigger"
            id={`${baseId}-trigger`}
            onClick={() => {
              if (isOpen) closeMenu(false);
              else openAndFocus(0);
            }}
            onKeyDown={(keyEvent) => {
              if (keyEvent.key === "ArrowDown") {
                keyEvent.preventDefault();
                openAndFocus(0);
              } else if (keyEvent.key === "ArrowUp") {
                keyEvent.preventDefault();
                openAndFocus(1 + providerLinks.length);
              }
            }}
            ref={triggerRef}
            type="button"
          >
            <svg aria-hidden="true" className="atc-icon" viewBox="0 0 20 20">
              <rect x="3" y="4.5" width="14" height="12" rx="2" />
              <path d="M6 2.8v3M14 2.8v3M3 8.5h14M7 12h2.2M11.5 12H13" />
            </svg>
            <span>Add to calendar</span>
          </button>

          <div
            aria-hidden={isOpen ? undefined : true}
            aria-labelledby={`${baseId}-trigger`}
            aria-orientation="horizontal"
            className="atc-menu"
            data-open={isOpen ? "true" : "false"}
            id={`${baseId}-menu`}
            role="menu"
          >
            <button
              className="atc-menu-item"
              onClick={downloadFile}
              onKeyDown={(keyEvent) => menuKeyDown(keyEvent, 0)}
              ref={rememberItem(0)}
              role="menuitem"
              tabIndex={isOpen ? 0 : -1}
              type="button"
            >
              Save .ics
            </button>
            <button
              className="atc-menu-item"
              onClick={() => void copyDetails()}
              onKeyDown={(keyEvent) => menuKeyDown(keyEvent, 1)}
              ref={rememberItem(1)}
              role="menuitem"
              tabIndex={isOpen ? 0 : -1}
              type="button"
            >
              Copy text
            </button>
            {providerLinks.map((link, index) => (
              <a
                className="atc-menu-item"
                href={link.href}
                key={link.href}
                onClick={() => changeOpen(false)}
                onKeyDown={(keyEvent) => menuKeyDown(keyEvent, index + 2)}
                ref={rememberItem(index + 2)}
                role="menuitem"
                tabIndex={isOpen ? 0 : -1}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="atc-footer">
          {copyText ? (
            <textarea
              aria-label="Booking details to copy"
              className="atc-copy-fallback"
              readOnly
              ref={fallbackTextRef}
              rows={3}
              value={copyText}
            />
          ) : (
            <p className="atc-status" role="status">
              {status}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
