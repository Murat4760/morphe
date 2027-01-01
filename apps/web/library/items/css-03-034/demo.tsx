"use client";

import VoiceNotePlayer from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper pb-[max(58px,18%)] text-ink">
      <div className="flex h-full items-center justify-center px-[4cqw]">
        <section className="shelf w-[92cqw] p-[2.5cqw]" aria-label="Kitchen message">
          <div className="flex items-center gap-[2cqw]">
            <span className="flex size-[10cqw] shrink-0 items-center justify-center rounded-full bg-ink font-display text-[4.2cqw] font-extrabold leading-none text-paper" aria-hidden="true">
              K
            </span>
            <div className="min-w-0">
              <h1 className="display m-0 text-[5.2cqw] leading-none">Kitchen note</h1>
              <p className="m-0 mt-[0.7cqw] text-[3cqw] font-semibold leading-none text-steel">Silent sample · no sound is stored</p>
            </div>
          </div>
          <div className="mt-[2.2cqw] rounded-[1.5cqw] border border-rail bg-white p-[1.6cqw] text-[clamp(10px,3.4cqw,21px)]">
            <VoiceNotePlayer autoPlay duration={12} seed={7311} bars={34} label="Kitchen voice note" />
          </div>
          <p className="m-0 mt-[1.4cqw] text-[3cqw] font-medium leading-[1.15] text-steel">
            “The fish soup is ready after five, and the bread comes out warm at six.”
          </p>
        </section>
      </div>
    </div>
  );
}
