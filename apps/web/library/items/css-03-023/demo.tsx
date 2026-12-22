"use client";

import LightLeak from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .film-edge-wash-demo .look-leak-pause {
          order: -1;
          z-index: 2;
          display: flex;
          min-height: 12cqw;
          align-items: center;
          justify-content: flex-end;
          gap: 1.7cqw;
          padding: 0 3.4cqw;
          background: var(--color-paper);
          color: var(--color-ink);
          font-size: 3.8cqw;
          font-weight: 650;
          line-height: 1;
          cursor: pointer;
          user-select: none;
        }
        .film-edge-wash-demo .look-leak-pause input {
          width: 4.2cqw;
          height: 4.2cqw;
          min-width: 16px;
          min-height: 16px;
          margin: 0;
          accent-color: var(--color-ink);
        }
        .film-edge-wash-demo .look-leak {
          min-height: 0;
          flex: 1;
        }
        .film-edge-wash-demo .look-leak img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
      `}</style>
      <div className="film-edge-wash-demo h-full w-full">
        <LightLeak groupClassName="flex h-full w-full flex-col">
          <img
            src="/library/samples/06.webp"
            alt="Dining room at night with set tables"
            width="1200"
            height="900"
          />
        </LightLeak>
      </div>
    </div>
  );
}
