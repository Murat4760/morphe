"use client";

import { useState } from "react";

export default function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "done" | "fail">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("fail");
    }
  };
  return (
    <button type="button" className="m-btn m-btn-quiet" onClick={copy}>
      {state === "idle" && "Copy command"}
      {state === "done" && "Copied"}
      {state === "fail" && "Copy failed, select the text"}
      <span className="sr-only" role="status">
        {state === "done" ? "Command copied" : ""}
      </span>
    </button>
  );
}
