"use client";

import { useEffect, useRef, useState } from "react";
import TimeoutWarning from "./component";

function usePreviewMotion() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return { rootRef, allowed };
}

export default function Demo() {
  const { rootRef, allowed } = usePreviewMotion();

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden">
      <TimeoutWarning
        initialSeconds={20}
        running={allowed === true}
        formName="booking notes"
      />
    </div>
  );
}
