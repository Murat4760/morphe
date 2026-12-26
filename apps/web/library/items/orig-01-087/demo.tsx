"use client";

import { useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import ContactReasonRouter, { type ContactRoute } from "./component";

const routes: ContactRoute[] = [
  {
    id: "booking",
    label: "Change a booking",
    contactName: "Front of house",
    channel: "000 000 0000",
    href: "tel:0000000000",
    hours: "Daily 10:00-22:00",
    prepare: ["booking date", "party size", "phone number"],
  },
  {
    id: "event",
    label: "Plan an event",
    contactName: "Events desk",
    channel: "events@example.com",
    href: "mailto:events@example.com",
    hours: "Mon-Fri 09:00-17:00",
    prepare: ["date", "guest count", "budget"],
  },
  {
    id: "work",
    label: "Ask about work",
    contactName: "Kitchen office",
    channel: "work@example.com",
    href: "mailto:work@example.com",
    hours: "Tue-Thu 14:00-17:00",
    prepare: ["role", "start date", "right to work"],
  },
  {
    id: "lost",
    label: "Lost item",
    contactName: "Front desk",
    channel: "000 000 0000",
    href: "tel:0000000000",
    hours: "Daily 12:00-22:30",
    prepare: ["visit date", "item details", "table or time"],
  },
  {
    id: "press",
    label: "Press",
    contactName: "Press inbox",
    channel: "press@example.com",
    href: "mailto:press@example.com",
    hours: "Mon-Fri 09:00-18:00",
    prepare: ["deadline", "publication", "question"],
  },
];

function usePreviewReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);
  const reduced = usePreviewReducedMotion(rootRef);
  const [selected, setSelected] = useState(routes[0].id);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const sequence = ["event", "lost", "press", "booking"];
    const timers = sequence.map((id, index) => window.setTimeout(() => {
      if (!interacted.current) setSelected(id);
    }, 650 + index * 760));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  const stopLinks = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
  };

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <ContactReasonRouter
        routes={routes}
        selectedRouteId={selected}
        onRouteChange={(id) => {
          interacted.current = true;
          setSelected(id);
        }}
        onContactLinkClick={stopLinks}
      />
    </div>
  );
}
