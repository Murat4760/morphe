"use client";

import { useEffect, useRef, useState } from "react";

import "./save-contact-card.css";

export type SaveContactCardProps = {
  venueName: string;
  phone: string;
  address: string;
  hours: string;
  className?: string;
};

type Status = "idle" | "saved" | "copied" | "error";

const escapeVcf = (value: string) =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");

const phoneLink = (phone: string) => phone.replace(/[^+\d]/g, "");

function contactText({ venueName, phone, address, hours }: Omit<SaveContactCardProps, "className">) {
  return [venueName, `Phone: ${phone}`, `Address: ${address}`, `Hours: ${hours}`].join("\n");
}

function vCard({ venueName, phone, address, hours }: Omit<SaveContactCardProps, "className">) {
  return [
    "BEGIN:VCARD",
    "VERSION:4.0",
    `FN:${escapeVcf(venueName)}`,
    `ORG:${escapeVcf(venueName)}`,
    `TEL;TYPE=work,voice:tel:${phoneLink(phone)}`,
    `ADR;TYPE=work:;;${escapeVcf(address)};;;;`,
    `NOTE:Hours: ${escapeVcf(hours)}`,
    "END:VCARD",
    "",
  ].join("\r\n");
}

export default function SaveContactCard({
  venueName,
  phone,
  address,
  hours,
  className = "",
}: SaveContactCardProps) {
  const [status, setStatus] = useState<Status>("idle");
  const timeoutRef = useRef<number | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const details = { venueName, phone, address, hours };

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const mark = (next: Status) => {
    setStatus(next);
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setStatus("idle"), 2400);
  };

  const saveCard = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    const blob = new Blob([vCard(details)], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    objectUrlRef.current = url;
    const link = document.createElement("a");
    link.href = url;
    link.download = `${venueName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "contact"}.vcf`;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => {
      if (objectUrlRef.current === url) objectUrlRef.current = null;
      URL.revokeObjectURL(url);
    }, 1000);
    mark("saved");
  };

  const copyDetails = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(contactText(details));
      mark("copied");
    } catch {
      mark("error");
    }
  };

  return (
    <section className={`scc ${className}`.trim()} aria-label={`Contact details for ${venueName}`}>
      <div className="scc-shell">
        <div className="scc-top">
          <div className="scc-identity">
            <span className="scc-monogram" aria-hidden="true">
              {venueName.trim().charAt(0) || "C"}
            </span>
            <h3>{venueName}</h3>
          </div>
          <span className="scc-status" data-status={status} role="status" aria-live="polite">
            {status === "idle" ? "" : status === "copied" ? "Copied" : status === "error" ? "Copy failed" : "Saved"}
          </span>
        </div>

        <dl className="scc-details">
          <div>
            <dt>Phone</dt>
            <dd><a href={`tel:${phoneLink(phone)}`}>{phone}</a></dd>
          </div>
          <div>
            <dt>Address</dt>
            <dd>{address}</dd>
          </div>
          <div>
            <dt>Hours</dt>
            <dd>{hours}</dd>
          </div>
        </dl>

        <div className="scc-actions">
          <button type="button" onClick={saveCard}>Save contact</button>
          <button type="button" onClick={copyDetails}>Copy details</button>
        </div>
      </div>
    </section>
  );
}
