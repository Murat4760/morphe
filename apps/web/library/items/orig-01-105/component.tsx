"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./attachment-tray.css";

export type AttachmentSeed = {
  name: string;
  size: number;
  progress?: number;
};

export type Attachment = AttachmentSeed & {
  id: string;
  progress: number;
};

export type AttachmentRejection = {
  id: string;
  name: string;
  reason: string;
};

export type AttachmentTrayProps = {
  title?: string;
  inputLabel?: string;
  accept?: string;
  maxBytes?: number;
  initialFiles?: AttachmentSeed[];
  simulate?: boolean;
  className?: string;
};

const fallbackFiles: AttachmentSeed[] = [
  { name: "catering-brief-garden-table-final.pdf", size: 1_760_000, progress: 18 },
  { name: "cake-reference-sketch.png", size: 864_000, progress: 44 },
];

const sizeFormatter = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });

function formatSize(bytes: number) {
  if (bytes >= 1_048_576) return `${sizeFormatter.format(bytes / 1_048_576)} MB`;
  if (bytes >= 1024) return `${sizeFormatter.format(bytes / 1024)} KB`;
  return `${bytes} B`;
}

function shortenMiddle(name: string, limit = 30) {
  const characters = [...name];
  if (characters.length <= limit) return name;
  const dot = name.lastIndexOf(".");
  const extension = dot > 0 && name.length - dot <= 8 ? name.slice(dot) : "";
  const stem = dot > 0 && name.length - dot <= 8 ? name.slice(0, dot) : name;
  const stemCharacters = [...stem];
  const room = Math.max(6, limit - [...extension].length - 1);
  const front = Math.ceil(room * 0.62);
  const back = room - front;
  return `${stemCharacters.slice(0, front).join("")}…${stemCharacters.slice(-back).join("")}${extension}`;
}

function acceptsFile(file: File, accept: string) {
  const type = file.type.toLowerCase();
  const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
  return accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
    .some((token) => {
      if (token.startsWith(".")) return token === extension;
      if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
      return token === type;
    });
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

export default function AttachmentTray({
  title = "Attachments",
  inputLabel = "Add files",
  accept = ".pdf,.png,.jpg,.jpeg",
  maxBytes = 5_242_880,
  initialFiles = fallbackFiles,
  simulate = true,
  className = "",
}: AttachmentTrayProps) {
  const inputId = useId().replace(/:/g, "");
  const helpId = `${inputId}-help`;
  const inputRef = useRef<HTMLInputElement>(null);
  const serialRef = useRef(0);
  const reduced = useReducedMotion();
  const [files, setFiles] = useState<Attachment[]>(() =>
    initialFiles.map((file, index) => ({
      ...file,
      id: `seed-${index}`,
      progress: Math.max(0, Math.min(100, Math.round(file.progress ?? 0))),
    })),
  );
  const [rejections, setRejections] = useState<AttachmentRejection[]>([]);
  const rejectionText = rejections.map((rejection) => `${shortenMiddle(rejection.name, 18)}: ${rejection.reason}`).join("; ");

  useEffect(() => {
    if (!simulate || !files.some((file) => file.progress < 100)) return undefined;
    const timer = window.setTimeout(() => {
      setFiles((current) =>
        current.map((file, index) => {
          if (file.progress >= 100) return file;
          const step = reduced ? 25 : 6 + ((index * 3) % 7);
          return { ...file, progress: Math.min(100, file.progress + step) };
        }),
      );
    }, reduced ? 520 : 260);
    return () => window.clearTimeout(timer);
  }, [files, reduced, simulate]);

  const addFiles = (selected: File[]) => {
    const accepted: Attachment[] = [];
    const refused: AttachmentRejection[] = [];
    for (const file of selected) {
      serialRef.current += 1;
      const id = `file-${Date.now()}-${serialRef.current}`;
      if (!acceptsFile(file, accept)) {
        refused.push({ id, name: file.name, reason: "use PDF, PNG or JPG" });
      } else if (file.size > maxBytes) {
        refused.push({ id, name: file.name, reason: `over the ${formatSize(maxBytes)} limit` });
      } else {
        accepted.push({ id, name: file.name, size: file.size, progress: 0 });
      }
    }
    if (accepted.length) setFiles((current) => [...current, ...accepted]);
    if (refused.length) setRejections((current) => [...current, ...refused].slice(-3));
  };

  const removeFile = (id: string) => {
    setFiles((current) => current.filter((file) => file.id !== id));
  };

  return (
    <section className={`atr ${className}`.trim()} aria-label={title}>
      <div className="atr-safe">
        <div className="atr-card">
          <header className="atr-head">
            <div className="atr-heading">
              <h2>{title}</h2>
              <p id={helpId}>PDF, PNG or JPG up to {formatSize(maxBytes)}. Nothing leaves this page.</p>
            </div>
            <button className="atr-add" onClick={() => inputRef.current?.click()} type="button">
              {inputLabel}
            </button>
            <input
              aria-describedby={helpId}
              aria-label={inputLabel}
              accept={accept}
              className="atr-input"
              id={inputId}
              multiple
              onChange={(event) => {
                addFiles(Array.from(event.currentTarget.files ?? []));
                event.currentTarget.value = "";
              }}
              ref={inputRef}
              tabIndex={-1}
              type="file"
            />
          </header>

          <div className="atr-alert" role={rejections.length ? "alert" : undefined}>
            <span className="atr-alert-text">{rejectionText || `${files.length} file${files.length === 1 ? "" : "s"} ready to attach`}</span>
          </div>

          <ul className="atr-list" aria-label="Chosen files">
            {files.length === 0 && <li className="atr-empty">No files yet.</li>}
            {files.map((file) => {
              const rawProgress = Math.max(0, Math.min(100, Math.round(file.progress)));
              const shownProgress = reduced ? Math.floor(rawProgress / 25) * 25 : rawProgress;
              const complete = rawProgress >= 100;
              return (
                <li className="atr-file" data-complete={complete ? "true" : "false"} key={file.id}>
                  <div className="atr-file-main">
                    <div className="atr-file-top">
                      <span className="atr-name" title={file.name}>{shortenMiddle(file.name)}</span>
                      <span className="atr-meta">{formatSize(file.size)} · {complete ? "ready" : `${shownProgress}%`}</span>
                    </div>
                    <div
                      aria-label={`${file.name} progress`}
                      aria-valuemax={100}
                      aria-valuemin={0}
                      aria-valuenow={shownProgress}
                      className="atr-progress"
                      role="progressbar"
                    >
                      <span style={{ transform: `scaleX(${shownProgress / 100})` }} />
                    </div>
                  </div>
                  <button aria-label={`Remove ${file.name}`} className="atr-remove" onClick={() => removeFile(file.id)} type="button">
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
