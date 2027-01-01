"use client";

import type { CSSProperties } from "react";
import "./hosts-signed-note.css";

export type HostSignedNoteProps = {
  lines: string[];
  signoff?: string;
  postscript?: string;
  reducedMotion?: boolean;
  className?: string;
};

export default function HostSignedNote({
  lines,
  signoff = "Your host",
  postscript,
  reducedMotion = false,
  className = "",
}: HostSignedNoteProps) {
  return (
    <section className={`hsn ${className}`.trim()} data-motion={reducedMotion ? "reduced" : "full"} aria-label="A signed note from the host">
      <div className="hsn-note">
        <div className="hsn-lines">
          {lines.map((line, index) => (
            <p className="hsn-line" style={{ "--delay": `${100 + index * 180}ms` } as CSSProperties} key={line}>{line}</p>
          ))}
        </div>
        <div className="hsn-signature-row">
          <svg className="hsn-signature" viewBox="0 0 150 54" role="img" aria-label="Signature">
            <path className="hsn-signature-path" d="M7 38 C18 8 29 6 31 25 C33 45 45 40 52 22 C57 8 66 10 66 25 C66 42 82 38 91 25 C98 15 106 18 108 30 C110 42 124 39 143 20" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path className="hsn-signature-path hsn-signature-path-dot" d="M119 44 L121 44" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <p className="hsn-signoff">{signoff}</p>
        </div>
        {postscript && (
          <div className="hsn-ps-wrap">
            <p className="hsn-ps"><span>P.S.</span> {postscript}</p>
          </div>
        )}
      </div>
    </section>
  );
}
