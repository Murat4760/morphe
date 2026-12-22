"use client";

import { useEffect, useState } from "react";
import "./data-saver-photo-notice.css";

export type DataSaverPhoto = {
  src: string;
  alt: string;
  label: string;
};

type DataSaverPhotoNoticeProps = {
  photos: DataSaverPhoto[];
  title?: string;
  saveData?: boolean;
  initiallyShowPhotos?: boolean;
  className?: string;
};

type ConnectionLike = {
  saveData?: boolean;
  addEventListener?: (type: "change", listener: () => void) => void;
  removeEventListener?: (type: "change", listener: () => void) => void;
};

function useBrowserSaveData() {
  const [detected, setDetected] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-data: reduce)");
    const connection = (window.navigator as Navigator & { connection?: ConnectionLike }).connection;
    const update = () => setDetected(Boolean(media.matches || connection?.saveData));

    update();
    media.addEventListener("change", update);
    connection?.addEventListener?.("change", update);
    return () => {
      media.removeEventListener("change", update);
      connection?.removeEventListener?.("change", update);
    };
  }, []);

  return detected;
}

function PhotoPlaceholder() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 24" focusable="false" className="dsn-icon">
      <rect x="3" y="3" width="26" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="10" cy="9" r="1.8" fill="currentColor" />
      <path d="m5.5 18.5 5.8-6 4.2 4.2 3-3 6 4.8" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
}

export default function DataSaverPhotoNotice({
  photos,
  title = "Photos",
  saveData,
  initiallyShowPhotos = false,
  className = "",
}: DataSaverPhotoNoticeProps) {
  const browserSaveData = useBrowserSaveData();
  const reducedData = saveData ?? browserSaveData;
  const preferenceUnknown = reducedData === null;
  const [showPhotos, setShowPhotos] = useState(initiallyShowPhotos);
  const photosVisible = reducedData === false || (reducedData === true && showPhotos);
  const photosHeld = !photosVisible;

  const statusTitle = preferenceUnknown
    ? "Checking data preference"
    : !reducedData
      ? "Photos are on"
      : showPhotos
        ? "Photos shown for this section"
        : `${photos.length} photo${photos.length === 1 ? "" : "s"} held back`;
  const statusDetail = preferenceUnknown
    ? "Photos stay off meanwhile."
    : !reducedData
      ? "No reduced-data preference detected."
      : showPhotos
        ? "They will use more data."
        : "Lower data is on for this section.";

  return (
    <section className={`dsn ${className}`.trim()} aria-label={title}>
      <div className="dsn-card">
        <header className="dsn-head">
          <div className="dsn-heading">
            <p>Gallery data</p>
            <h2>{title}</h2>
          </div>
          <span className="dsn-mode">{preferenceUnknown ? "Checking" : reducedData ? "Lower data" : "Full photos"}</span>
        </header>

        <div className="dsn-notice">
          <div className="dsn-notice-copy" role="status">
            <strong>{statusTitle}</strong>
            <span>{statusDetail}</span>
          </div>
          {reducedData === true && (
            <button
              type="button"
              className="dsn-toggle"
              aria-pressed={showPhotos}
              onClick={() => setShowPhotos((current) => !current)}
            >
              {showPhotos ? "Hide photos" : "Show photos"}
            </button>
          )}
        </div>

        {photos.length ? (
          <div className="dsn-grid">
            {photos.map((photo) => (
              <figure className="dsn-tile" key={photo.src}>
                <div className="dsn-media" data-held={photosHeld}>
                  {photosVisible ? (
                    <img src={photo.src} alt={photo.alt} width={1200} height={900} draggable={false} decoding="async" />
                  ) : (
                    <span className="dsn-placeholder">
                      <PhotoPlaceholder />
                      <span>Photo off</span>
                    </span>
                  )}
                </div>
                <figcaption>{photo.label}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="dsn-empty">No photos are listed.</p>
        )}
      </div>
    </section>
  );
}
