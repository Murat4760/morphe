"use client";

import ReplyByEstimate from "./component";

const officeDays = [1, 2, 3, 4, 5, 6];
const sentAt = new Date(2026, 5, 27, 22, 10);

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <ReplyByEstimate officeDays={officeDays} sentAt={sentAt} replyHours={15} />
    </div>
  );
}
