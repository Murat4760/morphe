"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ExpandableTable, type ExpandableColumn } from "./component";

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

interface ServiceRate {
  id: string;
  service: string;
  time: string;
  price: number;
  detail: string;
}

const money = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

const rates: ServiceRate[] = [
  {
    id: "counter",
    service: "Chef’s counter",
    time: "2 h",
    price: 65,
    detail: "Five courses; allergies noted.",
  },
  {
    id: "lunch",
    service: "Lunch set",
    time: "45 min",
    price: 18,
    detail: "Soup, main and tea before 4 pm.",
  },
];

const columns: ExpandableColumn<ServiceRate>[] = [
  { key: "service", header: "Service" },
  { key: "time", header: "Time", width: "18cqw", narrowHide: true },
  {
    key: "price",
    header: "Price",
    align: "right",
    width: "20cqw",
    render: (row) => money.format(row.price),
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [expanded, setExpanded] = useState<string[]>(["counter"]);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const root = rootRef.current;
    let stopped = false;
    const openFirst = window.setTimeout(() => setExpanded(["counter"]), 300);
    const cycle = window.setInterval(() => {
      if (!stopped) {
        setExpanded((current) => (current[0] === "counter" ? ["lunch"] : ["counter"]));
      }
    }, 2600);
    const stop = () => {
      stopped = true;
      window.clearInterval(cycle);
    };
    root?.addEventListener("pointerdown", stop, { once: true });
    root?.addEventListener("keydown", stop, { once: true });
    return () => {
      window.clearTimeout(openFirst);
      stop();
      root?.removeEventListener("pointerdown", stop);
      root?.removeEventListener("keydown", stop);
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .rates-demo {
          width: 86cqw;
          font-family: var(--font-sans);
          font-size: 4.3cqw;
          line-height: 1.25;
          --fd-et-expand-width: 14cqw;
          --e-bg: var(--color-white);
          --e-head: var(--color-paper);
          --e-fg: var(--color-ink);
          --e-mut: var(--color-steel);
          --e-line: color-mix(in srgb, var(--color-rail) 55%, transparent);
          --e-line2: var(--color-rail);
          --e-hover: color-mix(in srgb, var(--color-rail) 28%, transparent);
          --e-open: var(--color-paper);
          --e-accent: var(--color-ink);
          --e-ring: var(--color-ink);
        }
        .rates-demo .fd-et-card {
          border-radius: 3cqw;
        }
        .rates-demo .fd-et-th {
          height: 8cqw;
          padding-inline: 3cqw;
          font-size: 3.5cqw;
          line-height: 1.2;
        }
        .rates-demo .fd-et-td {
          height: 11cqw;
          padding-inline: 3cqw;
        }
        .rates-demo .fd-et-th:first-child,
        .rates-demo .fd-et-lead {
          padding-left: 2cqw;
          padding-right: 0;
        }
        .rates-demo .fd-et-chev {
          width: 10cqw;
          height: 10cqw;
          position: relative;
        }
        .rates-demo .fd-et-chev::after {
          content: "";
          position: absolute;
          inset: -2cqw;
        }
        .rates-demo .fd-et-chev svg {
          width: 4.2cqw;
          height: 4.2cqw;
        }
        .rates-demo .fd-et-detail {
          padding: 1cqw 3cqw 3cqw;
          font-size: 4.5cqw;
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      `}</style>
      <div className="flex h-[55cqw] items-center justify-center">
        <ExpandableTable
          caption="Service rates"
          className="rates-demo"
          columns={columns}
          data={rates}
          expanded={expanded}
          getRowId={(row) => row.id}
          onExpandedChange={setExpanded}
          renderDetail={(row) => row.detail}
          rowLabel={(row) => `Toggle details for ${row.service}`}
          single
        />
      </div>
    </div>
  );
}
