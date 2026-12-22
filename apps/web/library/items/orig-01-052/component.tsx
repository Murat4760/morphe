"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type RefObject } from "react";
import "./guest-photo-wall.css";

export type GuestPhoto = {
  id: string;
  src: string;
  alt: string;
  name: string;
  month: string;
  width?: number;
  height?: number;
};

export type GuestPhotoPreview = {
  url: string;
  fileName: string;
};

export type GuestPhotoWallState = {
  inputRef: RefObject<HTMLInputElement | null>;
  preview: GuestPhotoPreview | null;
  error: string | null;
  openPicker: () => void;
  selectFile: (file: File) => boolean;
  handleInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

export type GuestPhotoWallProps = {
  photos: GuestPhoto[];
  wall: GuestPhotoWallState;
  title?: string;
};

export function useGuestPhotoWall(): GuestPhotoWallState {
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [preview, setPreview] = useState<GuestPhotoPreview | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return false;
    }
    try {
      const url = URL.createObjectURL(file);
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = url;
      setPreview({ url, fileName: file.name || "Your photo" });
      setError(null);
      return true;
    } catch {
      setError("This photo could not be previewed.");
      return false;
    }
  }, []);

  const openPicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) selectFile(file);
      event.target.value = "";
    },
    [selectFile],
  );

  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    },
    [],
  );

  return useMemo(
    () => ({ inputRef, preview, error, openPicker, selectFile, handleInputChange }),
    [preview, error, openPicker, selectFile, handleInputChange],
  );
}

export default function GuestPhotoWall({
  photos,
  wall,
  title = "Shared at the table",
}: GuestPhotoWallProps) {
  const noteId = useId();
  const photoCount = photos.length + (wall.preview ? 1 : 0);

  return (
    <section className="wall" aria-label={title}>
      <div className="wall-card">
        <div className="wall-head">
          <div className="wall-heading">
            <p className="wall-kicker">Guest photos</p>
            <h2 className="wall-title">{title}</h2>
          </div>
          <span className="wall-count">{photoCount} photos</span>
        </div>

        <div className="wall-grid">
          {photos.map((photo, index) => (
            <figure className="wall-tile" style={{ "--tile-index": index } as CSSProperties} key={photo.id}>
              <img
                src={photo.src}
                alt={photo.alt}
                width={photo.width ?? 1200}
                height={photo.height ?? 900}
                decoding="async"
              />
              <figcaption>
                <strong>{photo.name}</strong>
                <span>{photo.month}</span>
              </figcaption>
            </figure>
          ))}

          <button
            type="button"
            className="wall-tile wall-add"
            style={{ "--tile-index": photos.length } as CSSProperties}
            data-has-preview={Boolean(wall.preview)}
            aria-describedby={noteId}
            aria-label={wall.preview ? "Replace your added photo" : undefined}
            onClick={wall.openPicker}
          >
            {wall.preview ? (
              <span className="wall-preview" key={wall.preview.url}>
                <img src={wall.preview.url} alt="Preview of the photo you chose" width={1200} height={900} decoding="async" />
                <span className="wall-caption">
                  <strong>You</strong>
                  <span>now</span>
                </span>
              </span>
            ) : (
              <span className="wall-empty">
                <span className="wall-plus" aria-hidden="true">+</span>
                <strong>Add yours</strong>
                <span>No upload</span>
              </span>
            )}
          </button>
        </div>

        <input hidden ref={wall.inputRef} name="guest-photo" type="file" accept="image/*" onChange={wall.handleInputChange} />
        <p className="wall-note" id={noteId}>
          {wall.error ?? "The photo is previewed only on this device."}
        </p>
        <p className="wall-sr-only" role="status">
          {wall.preview ? "Your photo preview was added." : ""}
        </p>
      </div>
    </section>
  );
}
