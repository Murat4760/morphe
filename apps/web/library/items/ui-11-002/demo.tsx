"use client";

import { Highlighter } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center bg-paper p-6 text-ink">
      <p className="display text-center text-[10cqw]">
        Bread rests{" "}
        <Highlighter action="highlight" color="#f2c200">
          for two days
        </Highlighter>{" "}
        and is{" "}
        <Highlighter action="underline" color="#14181a">
          baked at dawn.
        </Highlighter>
      </p>
    </div>
  );
}
