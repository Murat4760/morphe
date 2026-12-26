"use client";

import ReviewStarterPrompts, { type ReviewStarterPrompt } from "./component";

const prompts: ReviewStarterPrompt[] = [
  { id: "ate", label: "what I ate", sentence: "I ordered …" },
  { id: "service", label: "the service", sentence: "The service was …" },
  { id: "room", label: "the room", sentence: "The room felt …" },
  { id: "suits", label: "who it suits", sentence: "It would suit …" },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "19%" }}>
      <ReviewStarterPrompts prompts={prompts} autoDemo />
    </div>
  );
}
