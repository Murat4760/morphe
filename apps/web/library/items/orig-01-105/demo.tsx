"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import AttachmentTray, { type AttachmentSeed } from "./component";

const files: AttachmentSeed[] = [
  { name: "catering-brief-garden-table-final.pdf", size: 1_760_000, progress: 18 },
  { name: "cake-reference-sketch.png", size: 864_000, progress: 44 },
];

function usePreviewMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const motionAllowed = usePreviewMotion(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden pb-[18%]">
      <AttachmentTray title="Catering brief" initialFiles={files} simulate={motionAllowed === true} />
    </div>
  );
}
