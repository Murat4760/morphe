"use client";

import HousePlaylistTurntable, { type PlaylistSleeve } from "./component";

const records: PlaylistSleeve[] = [
  { id: "ember", title: "Ember", note: "slow room", side: "A", pattern: "lines" },
  { id: "citrus", title: "Citrus", note: "lunch light", side: "B", pattern: "dots" },
  { id: "rain", title: "Night rain", note: "late tables", side: "C", pattern: "blocks" },
];

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper p-[1.5%]" style={{ boxSizing: "border-box", paddingBottom: "max(58px, 21%)" }}>
      <HousePlaylistTurntable records={records} autoDemo />
    </div>
  );
}
