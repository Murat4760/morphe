"use client";

import PaperLanternRow from "./component";

const lanterns = [
  { id: "green", words: ["basil", "thyme"] },
  { id: "orchard", words: ["peach", "fig"] },
  { id: "fire", words: ["smoke", "ember"] },
  { id: "sweet", words: ["cocoa", "spice"] },
];

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper text-ink">
      <div className="h-full pb-[18%]">
        <PaperLanternRow lanterns={lanterns} autoDemo />
      </div>
    </div>
  );
}
