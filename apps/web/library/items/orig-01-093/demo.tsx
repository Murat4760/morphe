"use client";

import { useEffect, useRef, useState } from "react";
import TableReadyReply from "./component";

type ReplyId = "way" | "five" | "give";

function useReducedMotionPreference(rootRef: React.RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure = () => {
      const inPreview = Boolean(rootRef.current?.closest("[data-preview-item]"));
      setReduced(media.matches && !inPreview);
    };
    measure();
    media.addEventListener("change", measure);
    return () => media.removeEventListener("change", measure);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPreference(rootRef);
  const [reply, setReply] = useState<ReplyId | undefined>();
  const touchedRef = useRef(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!touchedRef.current) setReply("five");
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div
      ref={rootRef}
      className="h-full w-full overflow-hidden bg-paper p-2 pb-[20%] text-ink"
      onPointerDown={() => {
        touchedRef.current = true;
      }}
      onKeyDown={() => {
        touchedRef.current = true;
      }}
    >
      <TableReadyReply
        partyName="two guests"
        tableLabel="Window table"
        holdUntil="7:45 pm"
        autoReply={reply}
      />
    </div>
  );
}
