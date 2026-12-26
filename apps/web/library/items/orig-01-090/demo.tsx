"use client";

import PraiseCritiquePair from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <PraiseCritiquePair
        title="Useful guest notes"
        summary="Equal weight"
        praise={{
          label: "Praise",
          scoreLabel: "5.0 / 5",
          scoreNote: "Most helpful",
          month: "March",
          quote: "“Crisp fish, bright lemon, table on time.”",
          reply: "Thank you. The lemon sauce stays.",
        }}
        critique={{
          label: "Critique",
          scoreLabel: "3.0 / 5",
          scoreNote: "Most helpful",
          month: "March",
          quote: "“The rice was cool, service still kind.”",
          reply: "Sorry. Rice is now held hotter.",
        }}
      />
    </div>
  );
}
