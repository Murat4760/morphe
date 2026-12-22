"use client";

import { useId } from "react";

import "./assets";
import type {} from "./catering-pack.pdf";
import type {} from "./menu.pdf";
import "./download-list.css";

export type DownloadListFile = {
  id: string;
  title: string;
  type: string;
  size: string;
  language: string;
  href: string;
  description?: string;
  downloadName?: string;
};

type DownloadListProps = {
  files: DownloadListFile[];
  title?: string;
  intro?: string;
  className?: string;
};

function FileIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false" className="download-list__icon">
      <path
        d="M6.5 3.5h7.2l4.8 4.8v12.2h-12Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 3.8v4.7h4.7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9 14h6M9 17h4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function DownloadList({
  files,
  title = "Downloads",
  intro,
  className = "",
}: DownloadListProps) {
  const headingId = useId();

  return (
    <section className={`download-list ${className}`.trim()} aria-labelledby={headingId}>
      <div className="download-list__header">
        <h2 id={headingId}>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>

      {files.length === 0 ? (
        <p className="download-list__empty">No files are available.</p>
      ) : (
        <ul className="download-list__files">
          {files.map((file) => (
            <li key={file.id}>
              <a
                className="download-list__file"
                href={file.href}
                download={file.downloadName ?? true}
              >
                <FileIcon />
                <span className="download-list__body">
                  <span className="download-list__title-line">
                    <span className="download-list__title">{file.title}</span>
                  </span>
                  <span className="download-list__meta">
                    <span className="download-list__type">{file.type}</span> {file.size} · {file.language}
                  </span>
                  {file.description && <span className="download-list__description">{file.description}</span>}
                </span>
                <span className="download-list__action">Download</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
