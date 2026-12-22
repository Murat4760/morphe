"use client";

import OffsetInvitation from "./component";

export default function Demo() {
  return (
    <div
      id="tasting-invite"
      className="@container relative h-full w-full overflow-hidden bg-paper text-ink"
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a")) event.preventDefault();
      }}
    >
      <style>{`
        .invite-fit > section {
          width: 100%;
          height: 100%;
          max-width: none;
          padding: 3cqw 4cqw calc(56px + 2cqw);
          display: flex;
          align-items: center;
          overflow: hidden;
        }
        .invite-fit > section > div {
          width: 100%;
          max-width: none;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 4cqw;
          padding: 0;
          align-items: center;
        }
        .invite-fit > section > div > div:first-child {
          max-width: none;
        }
        .invite-fit > section > div > div:first-child > p:first-child {
          margin-top: 0;
          font-size: 3.8cqw;
          line-height: 1.1;
        }
        .invite-fit h2 {
          margin-top: 1cqw;
          font-size: 5.6cqw;
          line-height: 1.04;
          letter-spacing: -0.03em;
        }
        .invite-fit h2 + p {
          margin-top: 1.5cqw;
          font-size: 3.6cqw;
          line-height: 1.22;
        }
        .invite-fit a {
          margin-top: 2.2cqw;
          min-height: max(44px, 8cqw);
          padding: 0 3.6cqw;
          gap: 1.2cqw;
          border-radius: 1.6cqw;
          font-size: 3.8cqw;
          line-height: 1;
        }
        .invite-fit a svg {
          width: 4.2cqw;
          height: 4.2cqw;
          flex: none;
        }
        .invite-fit > section > div > div:last-child {
          padding-inline-start: 2cqw;
          padding-bottom: 2cqw;
        }
        .invite-fit > section > div > div:last-child > div {
          border-radius: 2.2cqw;
        }
        .invite-fit img {
          display: block;
          border-radius: 2.2cqw;
        }
      `}</style>
      <div className="invite-fit h-full w-full">
        <OffsetInvitation
          eyebrow="Thursday 14 May"
          title="Six plates at the counter"
          description="Six seasonal plates with bread. £48 each."
          actionLabel="See the menu"
          actionHref="#tasting-invite"
          imageSrc="/library/samples/11.webp"
          imageAlt="Small plates and a drink on a wooden table"
          imageWidth={1200}
          imageHeight={800}
        />
      </div>
    </div>
  );
}
