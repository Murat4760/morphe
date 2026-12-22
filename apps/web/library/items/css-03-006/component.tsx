"use client";

import { useEffect, useRef } from "react";
import { setupTearTicket, type TearTicketController } from "./tear-ticket";
import "./tear-ticket.css";
import "./ticket.css";

export interface TearTicketField {
  label: string;
  value: string;
}

export interface TearTicketProps {
  eyebrow: string;
  titleFrom: string;
  titleTo: string;
  fields: TearTicketField[];
  reference: string;
  stampLabel: string;
  stampValue: string;
  stubEyebrow: string;
  stubValue: string;
  stubDetail: string;
  stubAction: string;
  stubAriaLabel: string;
  instructions: string;
  doneMessage: string;
  resetMessage: string;
  resetLabel?: string;
  tearDistance?: number;
  autoDemo?: boolean;
  className?: string;
  onTear?: () => void;
  onReset?: () => void;
}

export default function TearTicket({
  eyebrow,
  titleFrom,
  titleTo,
  fields,
  reference,
  stampLabel,
  stampValue,
  stubEyebrow,
  stubValue,
  stubDetail,
  stubAction,
  stubAriaLabel,
  instructions,
  doneMessage,
  resetMessage,
  resetLabel = "Reset",
  tearDistance = 110,
  autoDemo = false,
  className,
  onTear,
  onReset,
}: TearTicketProps) {
  const ticketRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<TearTicketController | null>(null);

  useEffect(() => {
    const ticket = ticketRef.current;
    if (!ticket) return undefined;
    const controller = setupTearTicket(ticket);
    controllerRef.current = controller;
    return () => {
      controllerRef.current = null;
      controller.destroy();
    };
  }, []);

  useEffect(() => {
    const ticket = ticketRef.current;
    if (!ticket || (!onTear && !onReset)) return undefined;
    const handleTear = () => onTear?.();
    const handleReset = () => onReset?.();
    ticket.addEventListener("tickettear", handleTear);
    ticket.addEventListener("ticketreset", handleReset);
    return () => {
      ticket.removeEventListener("tickettear", handleTear);
      ticket.removeEventListener("ticketreset", handleReset);
    };
  }, [onTear, onReset]);

  useEffect(() => {
    if (!autoDemo) return undefined;
    const ticket = ticketRef.current;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !ticket?.closest("[data-preview-item]")
    ) {
      return undefined;
    }
    const timer = window.setTimeout(() => controllerRef.current?.tearByKey(), 1350);
    const cancel = () => window.clearTimeout(timer);
    ticket?.addEventListener("pointerdown", cancel, { capture: true });
    ticket?.addEventListener("keydown", cancel, { capture: true });
    return () => {
      window.clearTimeout(timer);
      ticket?.removeEventListener("pointerdown", cancel, { capture: true });
      ticket?.removeEventListener("keydown", cancel, { capture: true });
    };
  }, [autoDemo]);

  return (
    <div className={["tt-group", "tear-ticket", className].filter(Boolean).join(" ")}>
      <div
        className="tt"
        data-done={doneMessage}
        data-reset={resetMessage}
        data-tear={tearDistance}
        ref={ticketRef}
      >
        <div className="tt-main">
          <p className="tk-co">{eyebrow}</p>
          <p className="tk-route">
            <span>{titleFrom}</span>
            <svg viewBox="0 0 24 12" aria-hidden="true">
              <path d="M1 6h20M16 1.5 21 6l-5 4.5" />
            </svg>
            <span>{titleTo}</span>
          </p>
          <dl className="tk-grid">
            {fields.map((field) => (
              <div key={field.label}>
                <dt>{field.label}</dt>
                <dd className="num">{field.value}</dd>
              </div>
            ))}
          </dl>
          <p className="tk-ref num">{reference}</p>
          <p className="tk-stamp" aria-hidden="true">
            {stampLabel}
            <span className="num">{stampValue}</span>
          </p>
        </div>
        <button className="tt-stub" type="button" aria-label={stubAriaLabel}>
          <span className="tk-stub-t">{stubEyebrow}</span>
          <span className="tk-stub-v num">{stubValue}</span>
          <span className="tk-stub-l">{stubDetail}</span>
          <span className="tk-stub-tear" aria-hidden="true">
            {stubAction}
          </span>
        </button>
      </div>
      <div className="tk-foot">
        <p className="tt-status tk-status" role="status">
          {instructions}
        </p>
        <button className="tk-reset" type="button" data-tt-reset>
          {resetLabel}
        </button>
      </div>
    </div>
  );
}
