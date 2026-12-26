"use client";

import { useEffect, useRef, useState } from "react";
import FlavourProfileWeb, { type FlavourProfile } from "./component";

const broth: FlavourProfile = {
  id: "broth",
  label: "Charred leek broth",
  values: { sweet: 2, sour: 2, salty: 4, bitter: 3, smoky: 4 },
};

const shrub: FlavourProfile = {
  id: "shrub",
  label: "Pear shrub",
  values: { sweet: 4, sour: 5, salty: 0, bitter: 1, smoky: 0 },
};

export default function Demo() {
  const interacted = useRef(false);
  const [compared, setCompared] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!interacted.current) setCompared(true);
    }, 520);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <FlavourProfileWeb
        profile={broth}
        comparison={shrub}
        compared={compared}
        onComparedChange={(next) => {
          interacted.current = true;
          setCompared(next);
        }}
      />
    </div>
  );
}
