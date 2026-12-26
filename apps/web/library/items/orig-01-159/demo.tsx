"use client";

import LanguagesSpokenRow, { type SpokenLanguage } from "./component";

const languages: SpokenLanguage[] = [
  { code: "tr", name: "Türkçe", days: [0, 1, 2, 3, 4, 5, 6] },
  { code: "en", name: "English", days: [1, 2, 4, 5] },
  { code: "az", name: "Azərbaycanca", days: [3, 6, 0] },
  { code: "ru", name: "Русский", days: [2, 5] },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <LanguagesSpokenRow languages={languages} currentDay={5} />
    </div>
  );
}
