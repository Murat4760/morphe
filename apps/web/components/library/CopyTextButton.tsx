"use client";

import { useState, type ReactNode } from "react";

export default function CopyTextButton({
  text,
  children,
  className = "m-btn m-btn-quiet",
}: {
  text: string;
  children: ReactNode;
  className?: string;
}) {
  const [result, setResult] = useState<{ text: string; state: "idle" | "done" | "failed" }>({ text, state: "idle" });
  const state = result.text === text ? result.state : "idle";


  const copy = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard is unavailable");
      await navigator.clipboard.writeText(text);
      setResult({ text, state: "done" });
    } catch {
      setResult({ text, state: "failed" });
    }
  };

  return (
    <div className="min-w-0">
      <button type="button" className={className} onClick={copy}>
        {state === "done" ? "Copied" : children}
      </button>
      <span className="sr-only" role="status">
        {state === "done" ? "Copied" : state === "failed" ? "Copy failed, select the text" : ""}
      </span>
      {state === "failed" && (
        <label className="m-label mt-3">
          Copy failed, select this text
          <textarea
            readOnly
            value={text}
            rows={Math.min(10, Math.max(2, text.split("\n").length + 1))}
            onFocus={(event) => event.currentTarget.select()}
            className="m-field block max-h-[18dvh] select-text overflow-y-auto font-m-code"
          />
        </label>
      )}
    </div>
  );
}
