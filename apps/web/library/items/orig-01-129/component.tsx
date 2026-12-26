import "./deposit-balance-card.css";

type DepositBalanceCardProps = {
  total: number;
  paid: number;
  currency?: string;
  locale?: string;
  now: Date;
  paidAt: Date;
  nextDueAt: Date;
  eventAt: Date;
  guestCount?: number;
  title?: string;
  className?: string;
};

const dayMs = 24 * 60 * 60 * 1000;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function formatMoney(value: number, locale: string, currency: string) {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

function formatDate(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);
}

function daysLeftText(days: number) {
  if (days === 0) return "due today";
  if (days === 1) return "1 day left";
  if (days > 1) return `${days} days left`;
  if (days === -1) return "1 day overdue";
  return `${Math.abs(days)} days overdue`;
}

export default function DepositBalanceCard({
  total,
  paid,
  currency = "GBP",
  locale = "en-GB",
  now,
  paidAt,
  nextDueAt,
  eventAt,
  guestCount,
  title = "Event balance",
  className = "",
}: DepositBalanceCardProps) {
  const safeTotal = Math.max(0, total);
  const safePaid = clamp(paid, 0, safeTotal);
  const due = Math.max(0, safeTotal - safePaid);
  const paidRatio = safeTotal > 0 ? safePaid / safeTotal : 0;
  const dueRatio = safeTotal > 0 ? due / safeTotal : 0;
  const daysLeft = Math.round((startOfDay(nextDueAt) - startOfDay(now)) / dayMs);
  const moneyPaid = formatMoney(safePaid, locale, currency);
  const moneyDue = formatMoney(due, locale, currency);
  const moneyTotal = formatMoney(safeTotal, locale, currency);
  const eventMeta = `${formatDate(eventAt, locale)}${guestCount ? ` · ${guestCount} guests` : ""}`;

  return (
    <section className={`dbc ${className}`.trim()} aria-label={title}>
      <div className="dbc-card">
        <header className="dbc-head">
          <div className="dbc-heading">
            <h2>{title}</h2>
            <p>{eventMeta}</p>
          </div>
          <p className="dbc-total">{moneyTotal}</p>
        </header>

        <div className="dbc-bar" aria-hidden="true">
          {paidRatio > 0 && <span className="dbc-bar-paid" style={{ width: `${paidRatio * 100}%` }} />}
          {dueRatio > 0 && <span className="dbc-bar-due" style={{ width: `${dueRatio * 100}%` }} />}
        </div>

        <dl className="dbc-rows">
          <div className="dbc-row">
            <dt>Paid {formatDate(paidAt, locale)}</dt>
            <dd>{moneyPaid}</dd>
          </div>
          <div className="dbc-row">
            <dt>Due {formatDate(nextDueAt, locale)}</dt>
            <dd>
              {moneyDue} · {daysLeftText(daysLeft)}
            </dd>
          </div>
          <div className="dbc-row">
            <dt>Event total</dt>
            <dd>{moneyTotal}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
