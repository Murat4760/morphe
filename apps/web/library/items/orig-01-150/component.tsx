"use client";

import "./promised-actual-times.css";

export type PickupTime = {
  id: string;
  promised: string;
  ready: string;
};

type PromisedActualTimesProps = {
  pickups: PickupTime[];
  title?: string;
  className?: string;
};

function minutes(time: string) {
  const [hours = 0, mins = 0] = time.split(":").map(Number);
  return hours * 60 + mins;
}

function clock(total: number) {
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

function tickStep(span: number) {
  const niceSteps = [15, 30, 60, 120, 180, 240, 360, 720, 1440];
  return niceSteps.find((step) => span / step <= 4) ?? Math.ceil(span / 5760) * 1440;
}

export default function PromisedActualTimes({ pickups, title = "Promised and actual pickup times", className = "" }: PromisedActualTimesProps) {
  const rows = pickups
    .map((pickup, index) => {
      const promised = minutes(pickup.promised);
      const ready = minutes(pickup.ready);
      return { ...pickup, promised, ready, index, late: ready > promised };
    })
    .filter((pickup) => Number.isFinite(pickup.promised) && Number.isFinite(pickup.ready));

  if (!rows.length) return null;

  const times = rows.flatMap((pickup) => [pickup.promised, pickup.ready]);
  const earliest = Math.min(...times);
  const latest = Math.max(...times);
  const start = Math.floor((earliest - 10) / 30) * 30;
  const end = Math.ceil((latest + 10) / 30) * 30;
  const span = Math.max(30, end - start);
  const x = (time: number) => 4 + ((time - start) / span) * 92;
  const onTime = rows.filter((pickup) => !pickup.late).length;
  const step = tickStep(span);
  const firstTick = Math.ceil(start / step) * step;
  const ticks = Array.from({ length: Math.floor((end - firstTick) / step) + 1 }, (_, index) => firstTick + index * step);
  const sentence = `${onTime} of ${rows.length} were ready on time or early.`;

  return (
    <section className={`pat-root ${className}`.trim()} aria-label={title}>
      <div className="pat-head">
        <div>
          <h2>Last {rows.length} sample pickups</h2>
          <p>{sentence}</p>
        </div>
        <span>Sample</span>
      </div>

      <div className="pat-chart" aria-hidden="true">
        {rows.map((pickup) => {
          const left = Math.min(x(pickup.promised), x(pickup.ready));
          const width = Math.max(1.2, Math.abs(x(pickup.ready) - x(pickup.promised)));
          return (
            <div className="pat-row" data-late={pickup.late ? "true" : "false"} key={pickup.id}>
              <span className="pat-index">{pickup.index + 1}</span>
              <div className="pat-track">
                <span
                  className="pat-line"
                  style={{ left: `${left}%`, width: `${width}%`, animationDelay: `${pickup.index * 55}ms` }}
                />
                <span
                  className="pat-dot pat-dot-promised"
                  style={{ left: `${x(pickup.promised)}%`, animationDelay: `${pickup.index * 55 + 120}ms` }}
                />
                <span
                  className="pat-dot pat-dot-ready"
                  style={{ left: `${x(pickup.ready)}%`, animationDelay: `${pickup.index * 55 + 180}ms` }}
                />
              </div>
            </div>
          );
        })}
        <div className="pat-axis">
          {ticks.map((tick) => (
            <span key={tick} style={{ left: `${x(tick)}%` }}>
              {clock(tick)}
            </span>
          ))}
        </div>
      </div>

      <div className="pat-legend" aria-hidden="true">
        <span>
          <i className="pat-key pat-key-on" /> Ready on time or early
        </span>
        <span>
          <i className="pat-key pat-key-late" /> Ready late
        </span>
      </div>

      <table className="pat-sr-table">
        <caption>{sentence}</caption>
        <thead>
          <tr>
            <th scope="col">Pickup</th>
            <th scope="col">Promised</th>
            <th scope="col">Ready</th>
            <th scope="col">Result</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((pickup) => (
            <tr key={pickup.id}>
              <th scope="row">Pickup {pickup.index + 1}</th>
              <td>{clock(pickup.promised)}</td>
              <td>{clock(pickup.ready)}</td>
              <td>{pickup.late ? "Late" : "On time or early"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
