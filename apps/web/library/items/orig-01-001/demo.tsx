"use client";

import { useEffect, useRef, useState } from "react";
import ConnectionNotice from "./component";

export default function Demo() {
  const [simulatedOffline, setSimulatedOffline] = useState<boolean | null>(null);
  const interacted = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!interacted.current) setSimulatedOffline(true);
    }, 520);
    return () => window.clearTimeout(timer);
  }, []);

  const toggleConnection = () => {
    interacted.current = true;
    setSimulatedOffline((current) => !(current ?? false));
  };

  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-center justify-center px-[4cqw] pb-[20cqw]">
        <section className="shelf w-full p-[2.8cqw]" aria-label="Booking draft">
          <div className="flex items-center gap-[2cqw]">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[3.8cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
                Booking draft
              </p>
              <h2 className="display mt-[1cqw] text-[5cqw] leading-none">Table details</h2>
            </div>
            <button
              type="button"
              aria-pressed={simulatedOffline === true}
              onClick={toggleConnection}
              className="inline-flex min-h-[15.7cqw] shrink-0 items-center justify-center rounded-[1.4cqw] border-2 border-ink bg-ink px-[2.5cqw] text-[4.1cqw] font-semibold leading-none text-paper transition-colors duration-150 hover:bg-plate hover:text-ink [touch-action:manipulation]"
            >
              Simulate offline
            </button>
          </div>

          <div className="mt-[1.6cqw] min-h-[14cqw] text-[4.4cqw]">
            <ConnectionNotice forcedOffline={simulatedOffline} />
          </div>

          <div className="mt-[1.4cqw] flex items-center justify-between gap-[2cqw] border-t border-rail pt-[2cqw] text-[4.2cqw] font-medium leading-none text-steel">
            <span>
              Guests <strong className="font-semibold text-ink">2</strong>
            </span>
            <span>
              Time <strong className="font-semibold text-ink">19:30</strong>
            </span>
            <span className="text-ink">Window seat</span>
          </div>
        </section>
      </div>
    </div>
  );
}
