import ContactSheet, { type ContactFrame } from "./component";

const frames: ContactFrame[] = [
  {
    src: "/library/samples/01.webp",
    alt: "Shared table with several small plates",
    zoom: 1,
  },
  {
    src: "/library/samples/02.webp",
    alt: "Baked fish with lemon and tomato",
    zoom: 1.15,
    x: 0.45,
    y: 0.5,
  },
  {
    src: "/library/samples/09.webp",
    alt: "Round bread on a wooden board",
    zoom: 1.1,
    x: 0.5,
    y: 0.55,
  },
  {
    src: "/library/samples/11.webp",
    alt: "Small plate beside a bright orange drink",
    zoom: 1,
  },
];

export default function Demo() {
  return (
    <div className="contact-sheet-demo @container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .contact-sheet-demo > div {
          width: 96cqw;
          max-width: none;
          padding: 2cqw;
          border-radius: 2.2cqw;
        }
        .contact-sheet-demo > div > div:first-child {
          gap: 2cqw;
        }
        .contact-sheet-demo > div > div:first-child p:first-child {
          font-size: 4.8cqw;
          line-height: 1.05;
        }
        .contact-sheet-demo > div > div:first-child p:last-child {
          margin-top: .7cqw;
          font-size: 3.5cqw;
          line-height: 1.1;
        }
        .contact-sheet-demo button[aria-pressed] {
          height: 7cqw;
          gap: 1cqw;
          padding-inline: 2.2cqw;
          font-size: 3.6cqw;
          line-height: 1;
        }
        .contact-sheet-demo button[aria-pressed] svg {
          width: 2.8cqw;
          height: 2.8cqw;
        }
        .contact-sheet-demo div.mt-4.space-y-3 {
          margin-top: 2cqw;
        }
        .contact-sheet-demo div.mt-4.space-y-3 > div {
          padding-block: .6cqw;
        }
        .contact-sheet-demo div.mt-4.space-y-3 > div > div:nth-child(2) {
          gap: .7cqw;
          margin-top: .8cqw;
          padding-inline: .8cqw;
        }
        .contact-sheet-demo div.mt-4.space-y-3 > div > div:nth-child(3) {
          margin-top: .4cqw;
          padding-inline: .8cqw;
          font-size: 2.4cqw;
          line-height: 1;
        }
        .contact-sheet-demo div.mt-4.space-y-3 > div > div:nth-child(3) > span {
          padding-inline: .5cqw;
        }
        .contact-sheet-demo > div > div:last-of-type {
          margin-top: 1.8cqw;
          gap: 2cqw;
        }
        .contact-sheet-demo > div > div:last-of-type > p {
          font-size: 3.5cqw;
          line-height: 1;
        }
        .contact-sheet-demo > div > div:last-of-type button {
          height: 7cqw;
          padding-inline: 2.2cqw;
          font-size: 3.5cqw;
          line-height: 1;
        }
        .contact-sheet-demo > div > div:last-of-type button svg {
          width: 2.8cqw;
          height: 2.8cqw;
        }
      `}</style>
      <ContactSheet
        className="mt-[1.5cqw]"
        defaultMarks={{ 0: "pick", 2: "reject" }}
        firstFrame={12}
        frames={frames}
        perStrip={4}
        title="Menu shoot · spring"
      />
    </div>
  );
}
