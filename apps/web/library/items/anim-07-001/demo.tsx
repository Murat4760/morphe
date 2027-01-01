"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { BanknotesIcon, CreditCardIcon, QrCodeIcon, ReceiptPercentIcon } from "./component";

type IconHandle = {
  startAnimation: () => void;
  stopAnimation: () => void;
};

type IconKey = "card" | "cash" | "split" | "qr";

type Method = {
  key: IconKey;
  label: string;
  detail: string;
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

const methods: Method[] = [
  { key: "card", label: "Card at table", detail: "Chip or contactless" },
  { key: "cash", label: "Cash", detail: "Notes and coins" },
  { key: "split", label: "Split the bill", detail: "Up to four parts" },
  { key: "qr", label: "QR code", detail: "Scan at the table" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<IconHandle | null>(null);
  const cashRef = useRef<IconHandle | null>(null);
  const splitRef = useRef<IconHandle | null>(null);
  const qrRef = useRef<IconHandle | null>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [active, setActive] = useState<IconKey>("card");
  const canMove = reducedFrame === false;

  const handleFor = (key: IconKey): IconHandle | null => {
    if (key === "card") return cardRef.current;
    if (key === "cash") return cashRef.current;
    if (key === "split") return splitRef.current;
    return qrRef.current;
  };

  const icons: Record<IconKey, React.ReactNode> = {
    card: <CreditCardIcon ref={cardRef} size={25} aria-hidden="true" />,
    cash: <BanknotesIcon ref={cashRef} size={25} aria-hidden="true" />,
    split: <ReceiptPercentIcon ref={splitRef} size={25} aria-hidden="true" />,
    qr: <QrCodeIcon ref={qrRef} size={25} aria-hidden="true" />,
  };

  const play = (key: IconKey) => {
    if (!canMove) return;
    setActive(key);
    handleFor(key)?.startAnimation();
  };

  useEffect(() => {
    if (!canMove) return undefined;
    let index = 0;
    const run = () => {
      const method = methods[index];
      setActive(method.key);
      handleFor(method.key)?.startAnimation();
      index = (index + 1) % methods.length;
    };
    run();
    const timer = window.setInterval(run, 700);
    return () => window.clearInterval(timer);
  }, [canMove]);

  return (
    <div ref={rootRef} className="@container flex h-full w-full flex-col overflow-hidden bg-paper p-[2.5cqw] pb-[13cqw] text-ink">
      <section className="shelf relative flex min-h-0 flex-1 flex-col p-[3cqw]" aria-labelledby="checkout-icons-title">
        <div className="flex items-start justify-between gap-[3cqw]">
          <div className="min-w-0">
            <p className="text-[3.1cqw] font-medium leading-none text-steel">Table 12</p>
            <h2 id="checkout-icons-title" className="display mt-[1.1cqw] text-[5.5cqw] leading-none text-balance">
              Settle the bill
            </h2>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[2.8cqw] leading-none text-steel">Total</p>
            <p className="mt-[0.8cqw] text-[5cqw] font-semibold leading-none tabular-nums">₺640</p>
          </div>
        </div>

        <div className="mt-[3cqw] grid flex-1 grid-cols-2 content-stretch gap-[1.8cqw]">
          {methods.map((method) => {
            const isActive = active === method.key;
            return (
              <button
                key={method.key}
                type="button"
                onPointerEnter={() => play(method.key)}
                onFocus={() => play(method.key)}
                className={`flex min-h-0 touch-manipulation items-center gap-[2cqw] rounded-[1.8cqw] border px-[2cqw] py-[1.2cqw] text-left ${
                  reducedFrame ? "" : "transition-[transform,border-color,background-color] duration-200"
                } ${
                  isActive ? "border-ink bg-accent" : "border-rail bg-white hover:bg-accent"
                } focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}
                aria-pressed={isActive}
              >
                <span className={`flex h-[7.4cqw] w-[7.4cqw] shrink-0 items-center justify-center rounded-full border ${isActive ? "border-ink" : "border-rail"}`}>
                  {icons[method.key]}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[3.6cqw] font-semibold leading-[1.15]">{method.label}</span>
                  <span className="mt-[0.5cqw] block truncate text-[3cqw] leading-[1.15] text-steel">{method.detail}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-auto pt-[2.5cqw]" aria-hidden="true">
          <div className="border-t border-dashed border-rail" />
          <div className="mt-[1.6cqw] flex justify-center gap-[1cqw]">
            {Array.from({ length: 9 }, (_, index) => (
              <span key={index} className="h-[1.4cqw] w-[1.4cqw] rounded-full bg-rail" />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
