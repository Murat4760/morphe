"use client";

import FoldText from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full justify-center overflow-hidden bg-paper text-ink">
      <div className="flex h-[calc(100%-56px)] w-full items-center justify-center px-[5cqw]">
        <section className="fold-demo shelf w-[90cqw] p-[4cqw]" aria-label="Today’s bread">
          <style>{`
            .fold-demo { --dur-slow: 1s; --stagger: 140ms; }
            .fold-demo .fold-title { margin: 0; font-size: 10.5cqw; line-height: 1.15; letter-spacing: 0; }
            .fold-demo .fold-title .fold-word { margin-right: .12em; }
            .fold-demo .fold-title .fold-ch {
              width: 1.02em;
              margin-right: .06em;
              text-align: center;
              border-radius: .08em;
              color: var(--color-ink);
              background: var(--color-plate);
              box-shadow: inset 0 0 0 1px var(--color-rail);
            }
            .fold-demo .fold-title .fold-ch:nth-child(4n + 2) { background: var(--color-white); }
            .fold-demo .fold-title .fold-ch:nth-child(4n + 3) { background: var(--color-ink); color: var(--color-paper); }
            .fold-demo .fold-title .fold-ch:nth-child(4n + 4) { background: var(--color-rail); color: var(--color-ink); }
          `}</style>
          <p className="font-mono text-[3.2cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            Today from the oven
          </p>
          <FoldText text="BREAD" className="fold-title display mt-[2cqw]" />
          <p className="mt-[2cqw] max-w-[38ch] text-[3.5cqw] leading-snug text-steel">
            A slow loaf with a crisp crust, sliced to order after 16:30.
          </p>
          <dl className="mt-[3cqw] flex flex-wrap gap-x-[5cqw] gap-y-[1.6cqw]">
            <div>
              <dt className="text-[2.9cqw] leading-none text-steel">Bake</dt>
              <dd className="mt-[0.7cqw] text-[3.3cqw] font-semibold leading-none">16:30 today</dd>
            </div>
            <div>
              <dt className="text-[2.9cqw] leading-none text-steel">Price</dt>
              <dd className="mt-[0.7cqw] text-[3.3cqw] font-semibold leading-none">£4 a loaf</dd>
            </div>
            <div>
              <dt className="text-[2.9cqw] leading-none text-steel">Left</dt>
              <dd className="mt-[0.7cqw] text-[3.3cqw] font-semibold leading-none">9 of 24</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
