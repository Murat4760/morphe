"use client";

import { useState } from "react";
import QuoteValidityCard from "./component";

export default function Demo() {
  const [note, setNote] = useState<string>();

  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <QuoteValidityCard
        title="Catering quote"
        total={486}
        currency="GBP"
        issuedIso="2026-01-02"
        validUntilIso="2026-01-16"
        todayIso="2026-01-13"
        phone="000 000 0000"
        actionNote={note}
        onAction={(expired) => {
          setNote(expired ? "Sample request noted." : "Sample acceptance noted.");
        }}
      />
    </div>
  );
}
