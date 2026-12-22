"use client";

import { useState, type CSSProperties } from "react";
import { DiffReview, type FileChange } from "signoff-ui";
import "signoff-ui/styles.css";
import { Stage } from "@/components/demos/demo-kit";

const theme = {
  "--signoff-bg": "#ffffff",
  "--signoff-surface": "#eef0ec",
  "--signoff-surface-2": "#eef0ec",
  "--signoff-border": "#c9cec8",
  "--signoff-border-strong": "#5c666b",
  "--signoff-fg": "#14181a",
  "--signoff-fg-muted": "#5c666b",
  "--signoff-fg-subtle": "#5c666b",
  "--signoff-accent": "#14181a",
  "--signoff-accent-fg": "#14181a",
  "--signoff-on-accent": "#eef0ec",
  "--signoff-ring": "#14181a",
} as CSSProperties;

const files: FileChange[] = [
  {
    path: "lib/shelf.ts",
    oldContent: `export const shelf = {
  name: "Main shelf",
  slots: 12,
  open: false,
};

export function label(code: string) {
  return code;
}

export function isFull(used: number) {
  return used > shelf.slots;
}
`,
    newContent: `export const shelf = {
  name: "Main shelf",
  slots: 16,
  open: true,
};

export function label(code: string) {
  return code.toUpperCase();
}

export function isFull(used: number) {
  return used >= shelf.slots;
}
`,
  },
  {
    path: "lib/verdict.ts",
    oldContent: `export type Verdict = "keep" | "drop";
`,
    newContent: `export type Verdict = "keep" | "watch" | "drop";
`,
  },
];

export default function DiffReviewDemo() {
  const [result, setResult] = useState<string | null>(null);
  return (
    <Stage>
      <div className="w-full max-w-3xl">
        <p className="mb-3 text-t14 text-steel">Accept or reject each change, then press Apply. Keys: A accepts, R rejects, J and K move.</p>
        <div className="rounded-card border border-rail bg-white p-3 text-ink" style={theme}>
          <DiffReview
            files={files}
            onSubmit={(review) => {
              setResult(`${review.accepted} accepted, ${review.rejected} rejected, ${review.pending} left undecided.`);
            }}
          />
        </div>
        <p className="mt-3 min-h-6 text-t16 font-semibold" role="status">
          {result}
        </p>
      </div>
    </Stage>
  );
}
