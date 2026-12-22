"use client";

import { Alert, AlertDescription, AlertTitle } from "./component";

function WarningIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[4cqw] pt-[6cqw] pb-[max(64px,22cqw)]">
      <div className="alert-zoom w-full max-w-[78cqw]">
      <style>{`.alert-demo { grid-template-columns: max(16px, 4.8cqw) 1fr !important; column-gap: max(8px, 1.5cqw) !important; }
        @container (max-width: 320px) { .alert-zoom { zoom: 0.9; width: 92cqw !important; max-width: 92cqw !important; } }`}</style>
        <Alert variant="destructive" className="alert-demo rounded-[2cqw] border-ink bg-white px-[3.5cqw] py-[3cqw] text-ink [&>svg]:size-[5cqw]">
          <WarningIcon />
          <AlertTitle className="text-[4.8cqw] leading-tight">Allergen change tonight</AlertTitle>
          <AlertDescription className="mt-[0.8cqw] text-[4cqw] leading-snug text-steel [&_p]:leading-snug">
            <p>The mushroom pie now contains sesame. Choose the lemon fish or the bean stew.</p>
            <p className="font-medium text-ink">Ask your server before you order.</p>
          </AlertDescription>
        </Alert>
      </div>
      </div>
    </div>
  );
}
