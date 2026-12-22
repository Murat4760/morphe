"use client";

import { Marquee } from "./component";

const reviews = [
  ["The lamb flatbread disappeared in minutes.", "Aylin, supper club host"],
  ["A small room that feels carefully run.", "Mert, regular guest"],
  ["The citrus salad is worth crossing town for.", "Seda, food writer"],
  ["Service was quick without ever feeling rushed.", "Deniz, neighbourhood cook"],
];

export default function Demo() {
  return (
    <div className="flex h-full w-full items-center overflow-hidden bg-paper text-ink">
      <Marquee pauseOnHover repeat={3} className="[--duration:30s]">
        {reviews.map(([quote, person]) => (
          <figure key={person} className="shelf w-56 shrink-0 p-4">
            <blockquote className="text-t14 font-semibold leading-snug">“{quote}”</blockquote>
            <figcaption className="mt-3 text-t14 text-steel">{person}</figcaption>
          </figure>
        ))}
      </Marquee>
    </div>
  );
}
