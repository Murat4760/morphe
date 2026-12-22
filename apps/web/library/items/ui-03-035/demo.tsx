"use client";

import CausticsBackground from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .pool-demo,
        .pool-demo > div:last-child {
          min-height: 100% !important;
        }
        .pool-demo > div:last-child {
          justify-content: flex-start !important;
          gap: 2.6cqw !important;
          padding: 5cqw 5cqw 24cqw !important;
        }
        .pool-demo h2 {
          max-width: 12ch !important;
          font-size: 9.5cqw !important;
          line-height: 0.95 !important;
        }
        .pool-copy {
          max-width: 68cqw;
          border-radius: 2.2cqw;
          padding: 2.1cqw 2.8cqw;
          font-size: 3.8cqw;
          line-height: 1.25;
        }
      `}</style>
      <CausticsBackground
        title="Seafood by the water"
        maxDevicePixelRatio={1}
        className="pool-demo h-full min-h-full"
      >
        <div className="pool-copy border border-rail bg-white/80 text-ink" data-shadow="box">
          <p className="font-semibold">Grilled fish, lemon rice, outdoor tables.</p>
          <p className="mt-[0.8cqw] text-steel">Kitchen 12:00-23:00</p>
          <p className="text-steel">212 455 0180</p>
        </div>
      </CausticsBackground>
    </div>
  );
}
