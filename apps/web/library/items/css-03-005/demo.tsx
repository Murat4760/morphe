"use client";

import TrifoldSetMenus from "./component";

export default function Demo() {
  return (
    <div className="trifold-demo @container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .trifold-demo .trifold-mount {
          padding-top: 3cqw;
        }
        .trifold-demo .trifold {
          width: 88cqw;
          margin-inline: auto;
          color: #2b2420;
        }
        .trifold-demo .tri-face {
          box-shadow: inset 0 0 0 1px rgb(60 40 20 / .1);
        }
        .trifold-demo .plan {
          display: flex;
          min-height: 43cqw;
          flex-direction: column;
          gap: 1.1cqw;
          padding: 3cqw 2.6cqw;
        }
        .trifold-demo .plan h2 {
          margin: 0;
          font-size: 4cqw;
          font-weight: 700;
          line-height: 1.05;
          letter-spacing: -0.02em;
        }
        .trifold-demo .price {
          display: flex;
          align-items: baseline;
          gap: 0.9cqw;
          margin: auto 0 0;
        }
        .trifold-demo .price .num {
          font-family: var(--font-display);
          font-size: 7cqw;
          font-weight: 800;
          line-height: 1;
          letter-spacing: -0.03em;
        }
        .trifold-demo .per {
          color: #6f655c;
          font-size: 3cqw;
          line-height: 1;
        }
        .trifold-demo .plan-pick {
          background: #fff;
        }
        .trifold-demo .pick {
          align-self: flex-start;
          border-radius: 0.7cqw;
          background: #b5532f;
          padding: 0.55cqw 1cqw;
          color: #fff;
          font-size: 2.4cqw;
          font-weight: 700;
          letter-spacing: .06em;
          line-height: 1;
          text-transform: uppercase;
        }
        .trifold-demo .cover {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 1.4cqw;
          padding: 3cqw;
          background: #b5532f;
          color: #fbf3ea;
          text-align: center;
        }
        .trifold-demo .cover-mark {
          font-family: var(--font-display);
          font-size: 5.6cqw;
          font-weight: 800;
          line-height: 1;
          letter-spacing: -0.02em;
        }
        .trifold-demo .cover-sub {
          font-size: 3cqw;
          line-height: 1.15;
          opacity: .92;
        }
        .trifold-demo .cover-foot {
          position: absolute;
          right: 0;
          bottom: 2cqw;
          left: 0;
          font-size: 2.2cqw;
          letter-spacing: .07em;
          line-height: 1;
          opacity: .8;
          text-transform: uppercase;
        }
        .trifold-demo .addons {
          display: grid;
          align-content: center;
          gap: 1cqw;
          padding: 3cqw;
          color: #6f655c;
          font-size: 2.7cqw;
          line-height: 1.15;
        }
        .trifold-demo .addons-h {
          color: #2b2420;
          font-size: 2.3cqw;
          font-weight: 700;
          letter-spacing: .08em;
          text-transform: uppercase;
        }
        .trifold-demo .addons p,
        .trifold-demo .cover p {
          margin: 0;
        }
      `}</style>
      <TrifoldSetMenus
        coverTitle="Set menu"
        coverSubtitle="Three courses today"
        coverFoot="12:00 to 15:00"
        left={{ title: "Soup", price: "£9", label: "first" }}
        middle={{ title: "Baked fish", price: "£18", label: "main", featuredLabel: "Today" }}
        right={{ title: "Baklava", price: "£7", label: "sweet" }}
        addons={(
          <>
            <p className="addons-h">Small print</p>
            <p>Allergen guide at the table</p>
            <p>Service is included</p>
          </>
        )}
      />
    </div>
  );
}
