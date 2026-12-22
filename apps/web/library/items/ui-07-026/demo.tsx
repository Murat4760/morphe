"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Facebook02Icon, InstagramIcon, NewTwitterIcon } from "@hugeicons/core-free-icons";
import { MotionConfig } from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import Footer20 from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .footer20-demo > footer {
          height: 55cqw;
          min-height: 0;
          border-top: 0;
        }
        .footer20-demo > footer > div {
          height: 100%;
          max-width: none;
          padding: 3.4cqw 4cqw 0 !important;
          border-inline: 0 !important;
        }
        .footer20-demo > footer > div > div:first-child {
          grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.45fr) !important;
          gap: 3cqw !important;
          margin-bottom: 1.8cqw !important;
        }
        .footer20-demo > footer > div > div:first-child > div:first-child {
          grid-column: auto !important;
          gap: 1.25cqw !important;
        }
        .footer20-demo > footer > div > div:first-child > div:first-child > div:first-child {
          gap: 1cqw;
        }
        .footer20-demo > footer > div > div:first-child > div:first-child > div:first-child > svg {
          width: 5cqw;
          height: 5cqw;
        }
        .footer20-demo > footer > div > div:first-child > div:first-child span {
          margin-top: 0;
          font-size: 4.1cqw;
          line-height: 1.1;
          letter-spacing: 0.01em;
        }
        .footer20-demo > footer > div > div:first-child > div:first-child > p {
          max-width: none;
          font-size: 3.55cqw;
          line-height: 1.25;
        }
        .footer20-demo > footer > div > div:first-child > div:first-child > a {
          margin-top: 0;
          gap: 0.8cqw;
          font-size: 3.2cqw;
          line-height: 1.15;
          word-break: break-word;
        }
        .footer20-demo > footer > div > div:first-child > div:first-child > a svg {
          width: 3.6cqw;
          height: 3.6cqw;
          flex: none;
        }
        .footer20-demo > footer > div > div:first-child > div:last-child {
          grid-column: auto !important;
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
          gap: 2cqw !important;
        }
        .footer20-demo > footer > div > div:first-child > div:last-child > div {
          gap: 1cqw !important;
        }
        .footer20-demo h4 {
          font-size: 3.1cqw;
          line-height: 1.1;
        }
        .footer20-demo ul {
          gap: 0.65cqw !important;
        }
        .footer20-demo ul li a {
          font-size: 3.15cqw;
          line-height: 1.15;
        }
        .footer20-demo ul li.flex {
          gap: 1.4cqw;
          margin-top: 0.45cqw;
        }
        .footer20-demo ul li.flex svg {
          width: 4.2cqw;
          height: 4.2cqw;
        }
        .footer20-demo > footer > div > div:last-child {
          margin-top: auto !important;
        }
        .footer20-demo > footer svg {
          display: block;
        }
      `}</style>
      <div className="footer20-demo h-full w-full">
        {reduced !== null && (
          <MotionConfig reducedMotion={reduced ? "user" : "never"}>
            <Footer20
              brandName="Our kitchen"
              description="Seasonal plates, fresh bread and a quiet room for dinner."
              email="table@example.com"
              links={{
                good: [
                  { label: "Menu", href: "#menu" },
                  { label: "Hours", href: "#hours" },
                  { label: "Bookings", href: "#bookings" },
                ],
                boring: [
                  { label: "Allergies", href: "#allergies" },
                  { label: "Privacy", href: "#privacy" },
                  { label: "Help", href: "#help" },
                ],
                cool: [
                  { label: "Instagram", href: "#instagram" },
                  { label: "Facebook", href: "#facebook", icon: <HugeiconsIcon icon={Facebook02Icon} size={20} /> },
                  { label: "Instagram", href: "#instagram", icon: <HugeiconsIcon icon={InstagramIcon} size={20} /> },
                  { label: "X", href: "#x", icon: <HugeiconsIcon icon={NewTwitterIcon} size={20} /> },
                ],
              }}
            />
          </MotionConfig>
        )}
      </div>
    </div>
  );
}
