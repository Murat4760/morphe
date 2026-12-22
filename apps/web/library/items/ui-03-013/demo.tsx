"use client";

import { UtensilsCrossed } from "lucide-react";
import StackedEmptyState from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[3cqw] pt-[2cqw] pb-[max(64px,22cqw)]">
      <style>{`
        .stacked-empty { transform-origin: top center; zoom: 0.72; width: 300px; }
        @container (min-width: 480px) { .stacked-empty { zoom: 1.1; } }
        @container (max-width: 320px) {
          .stacked-empty [aria-hidden="true"] { zoom: 0.76; margin-bottom: -18px; }
          .stacked-empty p + p { display: none; }
        }
        .stacked-empty p:first-of-type { font-size: 23px !important; }
        .stacked-empty p + p { font-size: 15px !important; max-width: 250px !important; }
      `}</style>
      <div className="stacked-empty shrink-0">
        <StackedEmptyState
          icon={UtensilsCrossed}
          iconClassName="bg-ink text-paper"
          title="No specials today"
          description="The chef's board changes Thursday at 18:00."
          actions={(
            <>
              <button type="button" className="h-11 rounded-full bg-ink px-4 text-[14px] font-medium text-paper outline-hidden transition-colors duration-150 hover:bg-steel focus-visible:ring-2 focus-visible:ring-ink/40">
                See the full menu
              </button>
              <button type="button" className="h-11 rounded-full px-4 text-[14px] font-medium text-ink ring-1 ring-rail transition-colors duration-150 hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ink/40">
                Call to ask
              </button>
            </>
          )}
        />
      </div>
      </div>
    </div>
  );
}
