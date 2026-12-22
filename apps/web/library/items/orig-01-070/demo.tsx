"use client";

import CookieChoiceSheet, { type CookiePurpose } from "./component";

const purposes: CookiePurpose[] = [
  { id: "necessary", label: "Necessary", description: "Always on", required: true },
  { id: "preferences", label: "Preferences", description: "Choices" },
  { id: "analytics", label: "Analytics", description: "Count visits" },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "19%" }}>
      <CookieChoiceSheet
        storageKey="morphe-demo-cookie-choice-070"
        defaultChoosing
        legalText="We use necessary cookies to run the site. Optional cookies remember choices and count visits."
        purposes={purposes}
      >
        <span>Open today 12:00-22:30</span>
        <span>020 7946 0018</span>
      </CookieChoiceSheet>
    </div>
  );
}
