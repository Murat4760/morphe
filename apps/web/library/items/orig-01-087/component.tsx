"use client";

import { useId, useState, type ChangeEvent, type MouseEvent } from "react";

import "./contact-reason-router.css";

export type ContactRoute = {
  id: string;
  label: string;
  contactName: string;
  channel: string;
  href: string;
  hours: string;
  prepare: string[];
};

type ContactReasonRouterProps = {
  title?: string;
  question?: string;
  routes: ContactRoute[];
  selectedRouteId?: string;
  defaultRouteId?: string;
  onRouteChange?: (id: string) => void;
  onContactLinkClick?: (event: MouseEvent<HTMLAnchorElement>, route: ContactRoute) => void;
  className?: string;
};

function firstRoute(routes: ContactRoute[]) {
  return routes[0]?.id ?? "";
}

export default function ContactReasonRouter({
  title = "Contact the right desk",
  question = "What do you need?",
  routes,
  selectedRouteId,
  defaultRouteId,
  onRouteChange,
  onContactLinkClick,
  className = "",
}: ContactReasonRouterProps) {
  const reactId = useId().replace(/:/g, "");
  const questionId = `${reactId}-question`;
  const selectId = `${reactId}-select`;
  const radioName = `${reactId}-contact-reason`;
  const controlled = typeof selectedRouteId === "string";
  const [internalRouteId, setInternalRouteId] = useState(() => defaultRouteId ?? firstRoute(routes));
  const activeId = controlled ? selectedRouteId : internalRouteId;
  const active = routes.find((route) => route.id === activeId) ?? routes[0];

  if (!active) {
    return (
      <section className={`crr ${className}`.trim()}>
        <p className="crr-empty">No contact routes are available.</p>
      </section>
    );
  }

  const choose = (id: string) => {
    if (!controlled) setInternalRouteId(id);
    onRouteChange?.(id);
  };

  const chooseFromSelect = (event: ChangeEvent<HTMLSelectElement>) => {
    choose(event.target.value);
  };

  return (
    <section className={`crr ${className}`.trim()} aria-labelledby={questionId}>
      <div className="crr-card">
        <div className="crr-head">
          <div className="crr-heading">
            <p className="crr-kicker">Contact</p>
            <h2>{title}</h2>
          </div>
          <p className="crr-question" id={questionId}>
            {question}
          </p>
        </div>

        <div className="crr-options" role="group" aria-labelledby={questionId}>
          {routes.map((route) => (
            <label className="crr-option" key={route.id}>
              <input
                type="radio"
                name={radioName}
                value={route.id}
                checked={route.id === active.id}
                onChange={() => choose(route.id)}
              />
              <span>{route.label}</span>
            </label>
          ))}
        </div>

        <div className="crr-select-wrap">
          <label className="crr-select-label" htmlFor={selectId}>
            {question}
          </label>
          <select id={selectId} value={active.id} onChange={chooseFromSelect} aria-label={question}>
            {routes.map((route) => (
              <option value={route.id} key={route.id}>
                {route.label}
              </option>
            ))}
          </select>
        </div>

        <div className="crr-answer" aria-live="polite" aria-atomic="true">
          <div className="crr-answer-inner" key={active.id}>
            <div className="crr-contact-line">
              <div className="crr-contact-copy">
                <p className="crr-contact-label">{active.contactName}</p>
                <a
                  className="crr-channel"
                  href={active.href}
                  onClick={(event) => onContactLinkClick?.(event, active)}
                >
                  {active.channel}
                </a>
              </div>
              <p className="crr-hours">{active.hours}</p>
            </div>
            <div className="crr-ready">
              <p>Have ready</p>
              <ul>
                {active.prepare.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
