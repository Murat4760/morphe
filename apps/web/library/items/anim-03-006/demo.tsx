"use client";

import { Bars } from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-center justify-center px-[6cqw] pb-[15cqw]">
        <section className="shelf w-[82cqw] p-[5cqw] text-center" aria-label="Music status">
          <p className="font-mono text-[4cqw] font-semibold uppercase leading-none tracking-[0.08em] text-steel">
            Dining room
          </p>
          <div className="mt-[4cqw] flex justify-center text-ink">
            <Bars bars={5} className="h-[10cqw] w-[30cqw]" style={{ "--duration": "0.8s", "--delay": "0.1s" } as React.CSSProperties} />
          </div>
          <h2 className="display mt-[3cqw] text-[7cqw] leading-none">Setting the music</h2>
          <p className="mx-auto mt-[2cqw] max-w-[30ch] text-[4.2cqw] leading-snug text-steel">
            Playlist starts at 18:00.
          </p>
        </section>
      </div>
    </div>
  );
}
