"use client";

import BalancedQuoteMobile from "./component";

const quotes = [
  { id: "bread", text: "Warm bread, careful soup.", note: "supper guest" },
  { id: "calm", text: "The room felt calm.", note: "family table" },
  { id: "wait", text: "Worth the wait.", note: "birthday table" },
];

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper text-ink">
      <div className="h-full pb-[18%]">
        <BalancedQuoteMobile quotes={quotes} autoDemo />
      </div>
    </div>
  );
}
