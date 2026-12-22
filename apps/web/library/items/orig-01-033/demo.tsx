"use client";

import GiftCardBuilder from "./component";

export default function Demo() {
  return (
    <GiftCardBuilder
      amounts={[25, 50, 100]}
      initialAmount={50}
      initialRecipient="Mina"
      initialMessage="Dinner is on me. Save room for dessert."
      image={{
        src: "/library/samples/05.webp",
        alt: "Glasses of tea on a patterned table",
        width: 1200,
        height: 900,
      }}
      autoFlip
    />
  );
}
