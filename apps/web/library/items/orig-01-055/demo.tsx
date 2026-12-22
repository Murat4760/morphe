"use client";

import { useState } from "react";
import LanguageSuggestionBar from "./component";

const visitorLanguages = ["en-US", "en"];

export default function Demo() {
  const [choice, setChoice] = useState<string | null>(null);

  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[3%] pt-[3.5%]">
        <section className="shelf w-[94cqw] p-[2.4cqw] text-[4cqw]" aria-label="Menu page preview">
          <LanguageSuggestionBar
            pageLanguage="tr"
            offerLanguage="en"
            offerLanguageName="English"
            browserLanguages={visitorLanguages}
            rememberKey="morphe-library-language-demo"
            onSwitch={(language) => setChoice(language)}
          />
          {choice && (
            <p role="status" className="mt-[0.8cqw] text-[3.3cqw] font-medium leading-snug text-steel">
              Choice saved. The sample page does not change language.
            </p>
          )}

          <div className="mt-[2cqw] flex items-baseline justify-between gap-[2cqw] border-t border-rail pt-[2cqw]">
            <h2 className="display text-[5.4cqw] leading-none">Dinner menu</h2>
            <p className="text-[3.4cqw] font-medium leading-none text-steel">Open 12:00 to 23:00</p>
          </div>
          <p className="mt-[1cqw] text-[3.8cqw] leading-snug text-steel">
            Wood fired dishes, seasonal salads, warm bread and tea.
          </p>
        </section>
      </div>
    </div>
  );
}
