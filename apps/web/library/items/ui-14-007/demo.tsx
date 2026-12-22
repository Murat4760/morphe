"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { CardComment } from "./component";

function Stage({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="mx-auto flex w-full max-w-[460px] justify-center px-3 pt-3">{children}</div>
    </div>
  );
}

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [showReply, setShowReply] = useState(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const show = window.setTimeout(() => setShowReply(true), 350);
    const reset = window.setTimeout(() => setShowReply(false), 4300);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(reset);
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className={showReply ? "reply-demo force-reply h-full w-full" : "reply-demo h-full w-full"}>
      <style>{`
        .reply-demo.force-reply .group\\/comment > div:first-child {
          translate: 0 -100%;
          opacity: .6;
        }
        .reply-demo.force-reply .group\\/comment > div:last-child {
          translate: 0 0;
        }
      `}</style>
      <Stage>
        <CardComment commenter="A guest" replier="The host" />
      </Stage>
    </div>
  );
}
