"use client";

import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from "react";

import "./payment-retry-panel.css";

export type PaymentRetryStatus = "declined" | "retrying" | "success" | "other" | "counter";
export type PaymentRetryAction = "retry" | "other" | "counter" | "back" | "reset";

export type PaymentRetryPanelHandle = {
  runAction: (action: PaymentRetryAction) => void;
};

export type PaymentRetryPanelProps = {
  orderLabel?: string;
  keptLabel?: string;
  chargeNote?: string;
  retryResult?: "declined" | "success";
  retryDelay?: number;
  onAction?: (action: PaymentRetryAction) => void;
  className?: string;
};

type Copy = {
  eyebrow: string;
  title: string;
  body: string;
};

function copyFor(status: PaymentRetryStatus, repeated: boolean): Copy {
  if (status === "retrying") {
    return {
      eyebrow: "Trying again",
      title: "Trying the card again",
      body: "The order stays held while this attempt finishes.",
    };
  }
  if (status === "success") {
    return {
      eyebrow: "Payment complete",
      title: "Payment went through",
      body: "The order is confirmed. No further action is needed.",
    };
  }
  if (status === "other") {
    return {
      eyebrow: "Another way",
      title: "Use another way",
      body: "A payment link can be sent, or the bill can wait for the counter.",
    };
  }
  if (status === "counter") {
    return {
      eyebrow: "Counter payment",
      title: "Pay at the counter",
      body: "The order and the time are held until you arrive.",
    };
  }
  return {
    eyebrow: "Payment declined",
    title: repeated ? "The card was declined again" : "The card was declined",
    body: repeated ? "Nothing else changed. The same order is still held." : "Nothing else changed. The order is still held.",
  };
}

const PaymentRetryPanel = forwardRef<PaymentRetryPanelHandle, PaymentRetryPanelProps>(function PaymentRetryPanel({
  orderLabel = "Order for two · 19:30",
  keptLabel = "Held for 10 minutes",
  chargeNote = "No charge was made.",
  retryResult = "declined",
  retryDelay = 720,
  onAction,
  className = "",
}: PaymentRetryPanelProps, ref) {
  const baseId = useId().replace(/:/g, "");
  const headingId = `${baseId}-title`;
  const chargeId = `${baseId}-charge`;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const retryTimer = useRef<number | null>(null);
  const focusAfterError = useRef(false);
  const [status, setStatus] = useState<PaymentRetryStatus>("declined");
  const [repeatCount, setRepeatCount] = useState(0);
  const copy = copyFor(status, repeatCount > 0);
  const busy = status === "retrying";

  useEffect(() => {
    if (status === "declined" && focusAfterError.current) {
      headingRef.current?.focus();
      focusAfterError.current = false;
    }
  }, [status]);

  useEffect(() => {
    return () => {
      if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);
    };
  }, []);

  const act = useCallback(
    (action: PaymentRetryAction, moveFocus = false) => {
      onAction?.(action);
      if (action === "retry") {
        if (busy) return;
        if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);
        setStatus("retrying");
        retryTimer.current = window.setTimeout(() => {
          retryTimer.current = null;
          if (retryResult === "success") {
            setStatus("success");
          } else {
            focusAfterError.current = moveFocus;
            setRepeatCount((count) => count + 1);
            setStatus("declined");
          }
        }, Math.max(0, retryDelay));
        return;
      }
      if (action === "other") setStatus("other");
      if (action === "counter") setStatus("counter");
      if (action === "back") setStatus("declined");
      if (action === "reset") {
        focusAfterError.current = false;
        setRepeatCount(0);
        setStatus("declined");
      }
    },
    [busy, onAction, retryDelay, retryResult],
  );

  useImperativeHandle(ref, () => ({ runAction: (action: PaymentRetryAction) => act(action) }), [act]);

  return (
    <section className={`prp ${className}`.trim()} aria-label="Payment retry panel">
      <div className="prp-card" data-status={status}>
        <div className="prp-status-line">
          <span className="prp-mark" aria-hidden="true">
            {status === "success" ? "✓" : status === "retrying" ? "…" : "!"}
          </span>
          <span>{copy.eyebrow}</span>
          <em>Sample</em>
        </div>

        <div className="prp-copy" role={status === "declined" ? "alert" : undefined}>
          <h2 id={headingId} ref={headingRef} tabIndex={-1}>
            {copy.title}
          </h2>
          <p>{copy.body}</p>
        </div>

        <dl className="prp-kept" aria-label="What was kept">
          <div>
            <dt>Kept</dt>
            <dd>{orderLabel}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{keptLabel}</dd>
          </div>
        </dl>

        <p className="prp-charge" id={chargeId}>
          {chargeNote}
        </p>

        {status === "declined" || status === "retrying" ? (
          <div className="prp-actions" aria-label="Payment recovery actions">
            <button className="prp-action prp-primary" data-action="retry" disabled={busy} type="button" onClick={() => act("retry", true)}>
              {busy ? "Trying…" : "Try again"}
            </button>
            <button className="prp-action" data-action="other" disabled={busy} type="button" onClick={() => act("other")}>
              Use another way
            </button>
            <button className="prp-action" data-action="counter" disabled={busy} type="button" onClick={() => act("counter")}>
              Pay at the counter
            </button>
          </div>
        ) : status === "other" ? (
          <div className="prp-actions prp-actions-two" aria-label="Other payment actions">
            <button className="prp-action prp-primary" type="button" onClick={() => act("back")}>
              Try the card again
            </button>
            <button className="prp-action" type="button" onClick={() => act("counter")}>
              Pay at the counter
            </button>
          </div>
        ) : (
          <div className="prp-actions prp-actions-one" aria-label="Panel actions">
            <button className="prp-action prp-primary" type="button" onClick={() => act("reset")}>
              {status === "success" ? "Review payment choices" : "Back to payment choices"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
});

export default PaymentRetryPanel;
