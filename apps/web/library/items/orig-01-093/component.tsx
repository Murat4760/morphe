"use client";

import { useEffect, useState } from "react";
import "./table-ready-reply.css";

type ReplyId = "way" | "five" | "give";

type TableReadyReplyProps = {
  partyName?: string;
  tableLabel?: string;
  holdMinutes?: number;
  holdUntil?: string;
  autoReply?: ReplyId;
  className?: string;
};

const replies: Array<{ id: ReplyId; label: string; detail: string }> = [
  { id: "way", label: "On my way", detail: "We will hold the table while you arrive." },
  { id: "five", label: "5 more minutes", detail: "We will hold the table a little longer." },
  { id: "give", label: "Give up the table", detail: "The table can go to the next guests." },
];

const formatTime = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit" }).format(date);

export default function TableReadyReply({
  partyName = "Your party",
  tableLabel = "Window table for two",
  holdMinutes = 15,
  holdUntil,
  autoReply,
  className = "",
}: TableReadyReplyProps) {
  const [reply, setReply] = useState<ReplyId | null>(autoReply ?? null);
  const [checkingGiveUp, setCheckingGiveUp] = useState(false);

  useEffect(() => {
    if (autoReply) {
      setReply(autoReply);
      setCheckingGiveUp(false);
    }
  }, [autoReply]);

  const until = holdUntil ?? formatTime(new Date(Date.now() + holdMinutes * 60_000));
  const chosen = replies.find((item) => item.id === reply) ?? null;

  const choose = (id: ReplyId) => {
    if (id === "give") {
      setCheckingGiveUp(true);
      return;
    }
    setReply(id);
    setCheckingGiveUp(false);
  };

  const giveUp = () => {
    setReply("give");
    setCheckingGiveUp(false);
  };

  return (
    <section className={`trr ${className}`} aria-label="Table ready reply">
      <div className="trr-card" data-confirmed={reply ? "true" : "false"}>
        {reply && chosen ? (
          <div className="trr-result" aria-live="polite">
            <p className="trr-kicker">Reply sent</p>
            <h2 className="trr-title">{chosen.label}</h2>
            <p className="trr-copy">
              {reply === "give"
                ? "The table is released. Thanks for letting the team know."
                : `${chosen.detail} Held until ${until}.`}
            </p>
            <button type="button" className="trr-small" onClick={() => setReply(null)}>
              Change reply
            </button>
          </div>
        ) : checkingGiveUp ? (
          <div className="trr-check">
            <p className="trr-kicker">Check once more</p>
            <h2 className="trr-title">Give up the table?</h2>
            <p className="trr-copy">The table will be offered to the next guests.</p>
            <div className="trr-actions trr-actions-two">
              <button type="button" className="trr-button trr-danger" onClick={giveUp}>
                Yes, give it up
              </button>
              <button type="button" className="trr-button trr-quiet" onClick={() => setCheckingGiveUp(false)}>
                Keep it
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="trr-head">
              <p className="trr-kicker">Table ready</p>
              <h2 className="trr-title">Your table is ready</h2>
              <p className="trr-copy">
                {tableLabel} for {partyName}. Held until {until}.
              </p>
            </div>
            <div className="trr-actions" aria-label="Replies">
              {replies.map((item) => (
                <button key={item.id} type="button" className="trr-button" onClick={() => choose(item.id)}>
                  {item.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
