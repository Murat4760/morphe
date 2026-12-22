"use client";

import { useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";
import "./gift-card-builder.css";

export type GiftCardImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type GiftCardBuilderProps = {
  amounts?: number[];
  currency?: string;
  locale?: string;
  initialAmount?: number;
  initialRecipient?: string;
  initialMessage?: string;
  image?: GiftCardImage;
  autoFlip?: boolean;
  flipDelayMs?: number;
  className?: string;
};

function usePreviewMotion(rootRef: RefObject<HTMLElement | null>) {
  const [motionAllowed, setMotionAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setMotionAllowed(!query.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return motionAllowed;
}

function parseAmount(value: string) {
  const normalized = value.replace(",", ".").trim();
  if (!normalized) return null;
  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : Number.NaN;
}

function cardText(value: string, fallback: string) {
  const trimmed = value.trim();
  return trimmed || fallback;
}

type FaceProps = {
  side: "front" | "back";
  amount: string;
  recipient: string;
  message: string;
  image?: GiftCardImage;
  hidden?: boolean;
};

function GiftCardFace({ side, amount, recipient, message, image, hidden = false }: FaceProps) {
  return (
    <div className={`gcb-face gcb-face-${side}`} aria-hidden={hidden || undefined}>
      {side === "front" ? (
        <>
          {image ? (
            <img className="gcb-photo" src={image.src} alt={image.alt} width={image.width} height={image.height} />
          ) : null}
          <span className="gcb-card-label">Gift card</span>
          <strong className="gcb-card-amount">{amount}</strong>
          <span className="gcb-card-foot">Dinner · dessert · tea</span>
        </>
      ) : (
        <>
          <span className="gcb-card-label">Message side</span>
          <span className="gcb-card-to">For {recipient}</span>
          <span className="gcb-card-message">“{message}”</span>
          <span className="gcb-card-foot">{amount} · no payment here</span>
        </>
      )}
    </div>
  );
}

export default function GiftCardBuilder({
  amounts = [25, 50, 100],
  currency = "GBP",
  locale = "en-GB",
  initialAmount = 50,
  initialRecipient = "",
  initialMessage = "",
  image,
  autoFlip = false,
  flipDelayMs = 760,
  className = "",
}: GiftCardBuilderProps) {
  const rootRef = useRef<HTMLElement>(null);
  const motionAllowed = usePreviewMotion(rootRef);
  const autoFlippedRef = useRef(false);
  const [selectedAmount, setSelectedAmount] = useState(initialAmount);
  const [customAmount, setCustomAmount] = useState("");
  const [recipient, setRecipient] = useState(initialRecipient);
  const [message, setMessage] = useState(initialMessage);
  const [flipped, setFlipped] = useState(false);
  const uid = useId().replace(/:/g, "");
  const customErrorId = `${uid}-amount-error`;

  const money = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }),
    [currency, locale],
  );

  const parsedCustom = parseAmount(customAmount);
  const customInvalid = customAmount.trim().length > 0 && (parsedCustom === null || !Number.isFinite(parsedCustom) || parsedCustom < 1 || parsedCustom > 500);
  const activeAmount = customAmount.trim() && Number.isFinite(parsedCustom) ? Math.min(500, Math.max(1, parsedCustom as number)) : selectedAmount;
  const amountText = money.format(activeAmount);
  const recipientText = cardText(recipient, "a friend");
  const messageText = cardText(message, "Enjoy dinner on me.");

  useEffect(() => {
    if (!autoFlip || motionAllowed !== true || autoFlippedRef.current) return undefined;
    autoFlippedRef.current = true;
    const timer = window.setTimeout(() => setFlipped(true), flipDelayMs);
    return () => window.clearTimeout(timer);
  }, [autoFlip, flipDelayMs, motionAllowed]);

  const chooseAmount = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount("");
  };

  const motionState = motionAllowed === false ? "static" : "live";

  return (
    <section ref={rootRef} className={`gcb ${className}`.trim()} data-motion={motionState} aria-label="Gift card builder">
      <div className="gcb-shell">
        <div className="gcb-form">
          <div className="gcb-amounts" role="group" aria-label="Choose an amount">
            {amounts.slice(0, 3).map((amount) => {
              const active = !customAmount.trim() && selectedAmount === amount;
              return (
                <button
                  aria-pressed={active}
                  className="gcb-amount"
                  data-active={active}
                  key={amount}
                  onClick={() => chooseAmount(amount)}
                  type="button"
                >
                  {money.format(amount)}
                </button>
              );
            })}
          </div>

          <div className="gcb-split">
            <label className="gcb-field">
              <span>To</span>
              <input
                autoComplete="off"
                maxLength={28}
                name="gift-recipient"
                onChange={(event) => setRecipient(event.target.value)}
                placeholder="Name…"
                type="text"
                value={recipient}
              />
            </label>
            <label className="gcb-field gcb-field-custom">
              <span>Own</span>
              <input
                aria-describedby={customInvalid ? customErrorId : undefined}
                aria-invalid={customInvalid || undefined}
                autoComplete="off"
                inputMode="decimal"
                maxLength={6}
                name="gift-custom-amount"
                onChange={(event) => setCustomAmount(event.target.value.replace(/[^0-9.,]/g, ""))}
                placeholder="75"
                type="text"
                value={customAmount}
              />
              {customInvalid ? (
                <span className="gcb-error" id={customErrorId} role="alert">
                  Enter 1 to 500.
                </span>
              ) : null}
            </label>
          </div>

          <label className="gcb-field gcb-message-field">
            <span>Note</span>
            <textarea
              autoComplete="off"
              maxLength={90}
              name="gift-message"
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Enjoy dinner on me…"
              rows={1}
              value={message}
            />
          </label>
        </div>

        {motionAllowed === false ? (
          <div className="gcb-static-preview" aria-label="Front and message side preview">
            <div className="gcb-static-card">
              <GiftCardFace side="front" amount={amountText} recipient={recipientText} message={messageText} image={image} />
            </div>
            <div className="gcb-static-card">
              <GiftCardFace side="back" amount={amountText} recipient={recipientText} message={messageText} />
            </div>
          </div>
        ) : (
          <div className="gcb-preview">
            <span className="gcb-live">Live preview</span>
            <button
              aria-label={flipped ? "Show the amount side of the gift card" : "Show the message side of the gift card"}
              className="gcb-flip"
              onClick={() => setFlipped((value) => !value)}
              type="button"
            >
              <span className="gcb-card-space" data-flipped={flipped}>
                <span className="gcb-card-inner" data-flipped={flipped}>
                  <GiftCardFace side="front" amount={amountText} recipient={recipientText} message={messageText} image={image} hidden={flipped} />
                  <GiftCardFace side="back" amount={amountText} recipient={recipientText} message={messageText} hidden={!flipped} />
                </span>
              </span>
              <span className="gcb-turn" aria-hidden="true">Turn</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
