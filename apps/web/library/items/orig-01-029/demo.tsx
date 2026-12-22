"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import AutosaveRestore, { type AutosaveDraft, type AutosaveField } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

const fields: AutosaveField[] = [
  { name: "party", label: "Party name", autoComplete: "name", placeholder: "Family table…" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "020 7946 0018" },
  { name: "day", label: "Day", autoComplete: "off", placeholder: "Friday…" },
  { name: "guests", label: "Guests", type: "number", autoComplete: "off", inputMode: "numeric", placeholder: "2" },
  { name: "note", label: "Visit note", multiline: true, autoComplete: "off", placeholder: "A quiet corner if one is free…" },
];

const draftValues = {
  party: "Family table",
  phone: "020 7946 0018",
  day: "Friday",
  guests: "2",
  note: "A quiet corner if one is free.",
};

const demoDraft: AutosaveDraft = { values: draftValues, savedAt: Date.now() - 10_000 };

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full">
      {reducedFrame !== null && (
        <AutosaveRestore
          storageKey="morphe-orig-01-029-demo"
          title="Table request"
          fields={fields}
          demoDraft={demoDraft}
          autoDemo={!reducedFrame}
        />
      )}
    </div>
  );
}
