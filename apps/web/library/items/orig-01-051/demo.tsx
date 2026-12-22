"use client";

import ReadyNumbersBoard from "./component";

export default function Demo() {
  return (
    <ReadyNumbersBoard
      initialPreparing={["118", "119", "120"]}
      initialReady={["117", "116", "115"]}
      cycleMs={1250}
    />
  );
}
