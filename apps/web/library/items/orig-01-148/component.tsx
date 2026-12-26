"use client";

import "./table-request-buttons.css";

export type TableRequestState = "idle" | "asked" | "answered";

export type TableRequest = {
  id: string;
  label: string;
  state: TableRequestState;
  askedAt?: string;
};

type TableRequestButtonsProps = {
  requests: TableRequest[];
  className?: string;
  onAsk?: (id: string) => void;
  onTakeBack?: (id: string) => void;
};

function RequestIcon({ id }: { id: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg className="trb-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {id === "water" && (
        <g {...common}>
          <path d="M12 3.8s5.2 5.7 5.2 9.4a5.2 5.2 0 0 1-10.4 0c0-3.7 5.2-9.4 5.2-9.4Z" />
          <path d="M9.4 13.4a2.7 2.7 0 0 0 2 2.6" />
        </g>
      )}
      {id === "bill" && (
        <g {...common}>
          <path d="M7 4.5h10v15l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3v-15Z" />
          <path d="M9.5 8.5h5" />
          <path d="M9.5 12h5" />
        </g>
      )}
      {id !== "water" && id !== "bill" && (
        <g {...common}>
          <path d="M8.2 5.5c.7-.7 1.8-.7 2.4.1l.9 1.2c.5.6.4 1.5-.1 2l-.8.8c.9 2.1 2.5 3.7 4.6 4.6l.8-.8c.6-.5 1.5-.6 2-.1l1.2.9c.8.6.8 1.7.1 2.4l-1 1c-.7.7-1.7 1-2.6.7-5-1.4-8.7-5.1-10.1-10.1-.3-.9 0-1.9.7-2.6l1.9-1.3Z" />
        </g>
      )}
    </svg>
  );
}

function stateText(request: TableRequest) {
  if (request.state === "asked") return `Asked at ${request.askedAt || "20:14"}`;
  if (request.state === "answered") return "On the way";
  return "Table request";
}

function actionText(request: TableRequest) {
  if (request.state === "asked") return "Take back";
  if (request.state === "answered") return "Done";
  return "Ask";
}

export default function TableRequestButtons({ requests, className = "", onAsk, onTakeBack }: TableRequestButtonsProps) {
  const summary = requests.map((request) => `${request.label}: ${stateText(request)}.`).join(" ");
  const openCount = requests.filter((request) => request.state === "asked").length;

  const activate = (request: TableRequest) => {
    if (request.state === "idle") onAsk?.(request.id);
    else if (request.state === "asked") onTakeBack?.(request.id);
  };

  return (
    <section className={`trb-root ${className}`.trim()} aria-label="Table requests">
      <div className="trb-heading" aria-hidden="true">
        <span>Table requests</span>
        <strong>{openCount ? `${openCount} open` : "All clear"}</strong>
      </div>
      <div className="trb-list">
        {requests.map((request) => {
          const state = stateText(request);
          const action = actionText(request);
          const answered = request.state === "answered";
          return (
            <button
              type="button"
              className="trb-button"
              data-state={request.state}
              disabled={answered}
              key={request.id}
              onClick={() => activate(request)}
            >
              <RequestIcon id={request.id} />
              <span className="trb-copy">
                <span className="trb-label">{request.label}</span>
                <span className="trb-state" key={`${request.state}-${request.askedAt || "none"}`}>
                  {state}
                </span>
              </span>
              <span className="trb-action">
                <span className="trb-action-text" key={action}>
                  {action}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="trb-sr-only" role="status">
        {summary}
      </p>
    </section>
  );
}
