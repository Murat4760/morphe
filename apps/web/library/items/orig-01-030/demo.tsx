"use client";

import DropCapStoryOpener from "./component";

const paragraph =
  "Before the first tables fill, the room is quiet enough to hear bread crackle as it cools. The cook tastes the broth, the floor chalks the day’s fish, and the first pot of tea is set down where anyone can reach it.";

export default function Demo() {
  return (
    <div className="h-full w-full">
      <DropCapStoryOpener
        kicker="A house note"
        title="The hour before the first sitting"
        paragraph={paragraph}
        leadWords={3}
      />
    </div>
  );
}
