"use client";

import { useEffect, useId, useRef, useState } from "react";

import "./changed-basket-notice.css";

export type BasketChange = {
  id: string;
  dish: string;
  was: string;
  now: string;
  unavailable?: boolean;
};

type ChangedBasketNoticeProps = {
  title?: string;
  intro?: string;
  changes: BasketChange[];
  acceptLabel?: string;
  editLabel?: string;
  onAccept?: () => void;
  onEdit?: () => void;
  className?: string;
};

export default function ChangedBasketNotice({
  title = "Your basket changed",
  intro = "These dishes changed since you saved the basket.",
  changes,
  acceptLabel = "Accept changes",
  editLabel = "Edit basket",
  onAccept,
  onEdit,
  className = "",
}: ChangedBasketNoticeProps) {
  const reactId = useId().replace(/:/g, "");
  const titleId = `${reactId}-title`;
  const [state, setState] = useState<"pending" | "accepted" | "editing">("pending");
  const statusRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state !== "pending") statusRef.current?.focus();
  }, [state]);

  const accept = () => {
    setState("accepted");
    onAccept?.();
  };
  const edit = () => {
    setState("editing");
    onEdit?.();
  };

  return (
    <section className={`cbn ${className}`.trim()} aria-labelledby={titleId}>
      <div className="cbn-card">
        <div className="cbn-head">
          <p className="cbn-kicker">Saved basket</p>
          <h2 id={titleId}>{title}</h2>
          <p className="cbn-intro">{intro}</p>
        </div>

        {changes.length > 0 ? (
          <ul className="cbn-list" aria-label="Basket changes">
            {changes.map((change) => (
              <li key={change.id} data-unavailable={change.unavailable ? "true" : "false"}>
                <span className="cbn-dish">{change.dish}</span>
                <span className="cbn-change">
                  <span className="cbn-was">was {change.was}</span>
                  <span className="cbn-arrow" aria-hidden="true">→</span>
                  <strong className="cbn-now">now {change.now}</strong>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cbn-none">Nothing in the saved basket changed.</p>
        )}

        {state === "pending" && (
          <div className="cbn-actions">
            <button type="button" className="cbn-action cbn-primary" onClick={accept}>
              {acceptLabel}
            </button>
            <button type="button" className="cbn-action" onClick={edit}>
              {editLabel}
            </button>
          </div>
        )}
        <p
          ref={statusRef}
          className={state === "pending" ? "cbn-sr-only" : "cbn-status"}
          role="status"
          tabIndex={-1}
        >
          {state === "pending"
            ? ""
            : state === "accepted"
              ? "Changes accepted. The basket is ready to review."
              : "The basket is open for editing."}
        </p>
      </div>
    </section>
  );
}
