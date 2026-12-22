"use client";

import { useCallback, useEffect, useId, useState } from "react";
import "./cut-approval-sheet.css";

export type ApprovalCut = {
  id: string;
  title: string;
};

type Decision = "approve" | "changes";

type CutApprovalSheetProps = {
  cuts: ApprovalCut[];
  title?: string;
  autoDemo?: boolean;
  className?: string;
  onSignOff?: () => void;
};

export default function CutApprovalSheet({
  cuts,
  title = "Cut approval",
  autoDemo = false,
  className = "",
  onSignOff,
}: CutApprovalSheetProps) {
  const instanceId = useId();
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [signedOff, setSignedOff] = useState(false);

  const choose = useCallback((cutId: string, decision: Decision) => {
    setDecisions((current) => ({ ...current, [cutId]: decision }));
    setSignedOff(false);
  }, []);

  useEffect(() => {
    if (!autoDemo || cuts.length === 0) return undefined;
    const sequence: Array<[string, Decision, number]> = [
      [cuts[0].id, "approve", 430],
      [cuts[1]?.id ?? cuts[0].id, "changes", 1240],
    ];
    const timers = sequence.map(([cutId, decision, delay]) => window.setTimeout(() => choose(cutId, decision), delay));
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [autoDemo, cuts, choose]);

  const decidedCount = cuts.filter((cut) => decisions[cut.id]).length;
  const allDecided = cuts.length > 0 && decidedCount === cuts.length;

  const signOff = () => {
    if (!allDecided) return;
    setSignedOff(true);
    onSignOff?.();
  };

  return (
    <section className={`mo-approval ${className}`} aria-label={title}>
      <div className="mo-approval-inner">
        <header className="mo-approval-head">
          <div className="mo-approval-heading">
            <p className="mo-approval-kicker">Promo review</p>
            <h2 className="mo-approval-title">{title}</h2>
            <p className="mo-approval-count" role="status" aria-live="polite">
              {signedOff ? "Signed off" : `${decidedCount} of ${cuts.length} decided`}
            </p>
          </div>
          <button type="button" className="mo-approval-signoff" disabled={!allDecided || signedOff} onClick={signOff}>
            {signedOff ? "Signed off" : "Sign off"}
          </button>
        </header>

        <div className="mo-approval-rows">
          {cuts.map((cut, index) => {
            const decision = decisions[cut.id];
            const titleId = `${instanceId}-cut-title-${cut.id}`;
            const noteId = `${instanceId}-cut-note-${cut.id}`;
            return (
              <div className="mo-cut-row" key={cut.id}>
                <div className="mo-cut-name" id={titleId}>
                  <span>Cut {index + 1}</span>
                  <strong>{cut.title}</strong>
                </div>

                <div className="mo-cut-choices" role="radiogroup" aria-labelledby={titleId}>
                  <label className="mo-cut-choice" data-checked={decision === "approve"}>
                    <input
                      type="radio"
                      name={`${instanceId}-decision-${cut.id}`}
                      value="approve"
                      checked={decision === "approve"}
                      onChange={() => choose(cut.id, "approve")}
                    />
                    <span className="mo-cut-choice-mark" aria-hidden="true" />
                    <span className="mo-cut-choice-text">Approve</span>
                  </label>

                  <label className="mo-cut-choice" data-checked={decision === "changes"}>
                    <input
                      type="radio"
                      name={`${instanceId}-decision-${cut.id}`}
                      value="changes"
                      checked={decision === "changes"}
                      onChange={() => choose(cut.id, "changes")}
                    />
                    <span className="mo-cut-choice-mark" aria-hidden="true" />
                    <span className="mo-cut-choice-text">Needs changes</span>
                  </label>
                </div>

                <div className="mo-cut-note">
                  <input
                    id={noteId}
                    name={`${instanceId}-note-${cut.id}`}
                    autoComplete="off"
                    value={notes[cut.id] ?? ""}
                    onChange={(event) => setNotes((current) => ({ ...current, [cut.id]: event.target.value }))}
                  />
                  <label htmlFor={noteId}>Note</label>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
