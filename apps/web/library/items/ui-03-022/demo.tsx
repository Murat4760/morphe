"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { StackPanel, type StackPage } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [dietary, setDietary] = useState("vegetarian");

  useEffect(() => {
    if (reduced !== false) return undefined;
    const root = rootRef.current;
    const click = (id: string) => {
      root?.querySelector<HTMLButtonElement>(`[data-row="${id}"]`)?.click();
    };
    const timers = [
      window.setTimeout(() => click("lunch"), 450),
      window.setTimeout(() => click("dietary"), 2300),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  const choice = (id: string, label: string) => ({
    id,
    label,
    detail: "No extra charge",
    selected: dietary === id,
    onSelect: () => setDietary(id),
  });

  const pages: Record<string, StackPage> = {
    packages: {
      title: "Catering",
      sections: [
        {
          rows: [
            { id: "lunch", label: "Lunch buffet", detail: "£24 each", to: "lunch" },
            { id: "evening", label: "Evening sharing", detail: "£38 each", to: "evening" },
          ],
          footer: "Sample prices per person. Tell us about allergies before ordering.",
        },
      ],
    },
    lunch: {
      title: "Lunch",
      sections: [
        {
          title: "Included",
          rows: [
            { id: "hot", label: "Two hot dishes", detail: "Included" },
            { id: "salads", label: "Seasonal salads", detail: "Included" },
            { id: "dietary", label: "Dietary options", detail: "Choose", to: "dietary" },
          ],
          footer: "Lunch service runs from 12:00 to 14:30.",
        },
      ],
    },
    dietary: {
      title: "Dietary options",
      sections: [
        {
          title: "Choose one",
          rows: [
            choice("vegetarian", "Vegetarian dishes"),
            choice("vegan", "Vegan dishes"),
            choice("no-gluten", "No gluten ingredients"),
          ],
          footer: "Ask about ingredients before ordering.",
        },
      ],
    },
    evening: {
      title: "Evening sharing",
      sections: [
        {
          title: "Included",
          rows: [
            { id: "plates", label: "Four sharing plates", detail: "Included" },
            { id: "bread", label: "Warm bread", detail: "Included" },
            { id: "sweet", label: "Small sweets", detail: "Included" },
          ],
          footer: "Dinner service runs from 18:00 to 22:00.",
        },
      ],
    },
  };

  if (reduced === null) return <div ref={rootRef} className="h-full w-full bg-paper" />;

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .stack-demo > div:first-child {
          height: 9cqw;
          padding-inline: 2cqw;
        }
        .stack-demo > div:first-child > button {
          font-size: 3.8cqw;
          line-height: 1.2;
        }
        .stack-demo > div:first-child > span {
          font-size: 4.2cqw;
          line-height: 1.2;
        }
        .stack-demo h3 {
          margin-bottom: 1cqw;
          padding-inline: 3cqw;
          font-size: 3.3cqw;
          line-height: 1.25;
        }
        .stack-demo li > button,
        .stack-demo li > div {
          min-height: 10cqw;
          gap: 2cqw;
          padding: 1.5cqw 3cqw;
        }
        .stack-demo li > button > span:first-child,
        .stack-demo li > div > span:first-child {
          font-size: 4.05cqw;
          line-height: 1.25;
        }
        .stack-demo li > button > span:nth-child(2),
        .stack-demo li > div > span:nth-child(2) {
          font-size: 3.45cqw;
          line-height: 1.25;
        }
        .stack-demo section > p {
          margin-top: 1cqw;
          padding-inline: 3cqw;
          font-size: 3.1cqw;
          line-height: 1.35;
        }
        .stack-demo svg {
          width: 3.6cqw;
          height: 3.6cqw;
        }
        @container (max-width: 400px) {
          .stack-demo > div:first-child {
            height: 7.5cqw;
          }
          .stack-demo .flex.flex-col.gap-5 {
            gap: 2cqw;
            padding: 1cqw 3cqw 2cqw;
          }
        }
      `}</style>
      <div className="flex h-full w-full items-start justify-center px-[4cqw] pb-[20cqw] pt-[2cqw]">
        <StackPanel
          className="stack-demo w-[88cqw] max-w-none border-rail bg-white text-ink"
          pages={pages}
          root="packages"
        />
      </div>
    </div>
  );
}
