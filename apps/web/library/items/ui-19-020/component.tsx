"use client";

import { AlertCircleIcon, ImageIcon, UploadIcon, XIcon } from "lucide-react";

import { Button } from "./button";
import { useFileUpload } from "./use-file-upload";

export default function ReferencePhotoDrop() {
  const maxSizeMB = 2;
  const maxSize = maxSizeMB * 1024 * 1024; // 2MB default

  const [
    { files, isDragging, errors },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      removeFile,
      getInputProps,
    },
  ] = useFileUpload({
    accept: "image/png,image/jpeg,image/jpg,image/gif",
    maxSize,
  });
  const previewUrl = files[0]?.preview || null;
  const _fileName = files[0]?.file.name || null;

  return (
    <div className="@container flex h-full w-full flex-col gap-[1cqw] bg-paper p-[2%] text-ink">
      <div className="relative h-full min-h-0">
        {/* Drop area */}
        <div
          className="relative flex h-full min-h-[52cqw] flex-col items-center justify-center overflow-hidden rounded-[2cqw] border border-input border-dashed bg-white p-[2cqw] transition-colors has-[input:focus]:border-ring has-[input:focus]:ring-[3px] has-[input:focus]:ring-ring/50 data-[dragging=true]:bg-accent/50"
          data-dragging={isDragging || undefined}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <input
            {...getInputProps()}
            aria-label="Choose a reference photo"
            className="sr-only"
          />
          {previewUrl ? (
            <div className="absolute inset-0 flex items-center justify-center p-[2cqw]">
              <img
                alt={files[0]?.file?.name || "Reference photo preview"}
                className="mx-auto max-h-full rounded-[1cqw] object-contain"
                src={previewUrl}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-[2cqw] py-[1.5cqw] text-center">
              <div
                aria-hidden="true"
                className="mb-[1.2cqw] flex size-[11cqw] shrink-0 items-center justify-center rounded-full border bg-background"
              >
                <ImageIcon className="size-[4cqw] opacity-60" />
              </div>
              <p className="mb-[0.7cqw] font-medium text-[4cqw] leading-none">Drop a reference photo here</p>
              <p className="max-w-[52cqw] text-muted-foreground text-[3cqw] leading-[1.15]">
                PNG, JPG or GIF, at most {maxSizeMB}MB. The photo stays on this device; nothing is uploaded.
              </p>
              <Button
                className="mt-[1.6cqw] h-[9cqw] min-h-[44px] rounded-[1cqw] px-[3cqw] text-[3.3cqw]"
                onClick={openFileDialog}
                variant="outline"
              >
                <UploadIcon
                  aria-hidden="true"
                  className="-ms-[0.5cqw] size-[3.6cqw] opacity-60"
                />
                Choose photo
              </Button>
            </div>
          )}
        </div>

        {previewUrl && (
          <div className="absolute top-[2cqw] right-[2cqw]">
            <button
              aria-label="Remove reference photo"
              className="z-50 flex size-11 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white outline-none transition-[color,box-shadow] hover:bg-black/80 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              onClick={() => removeFile(files[0]?.id)}
              type="button"
            >
              <XIcon aria-hidden="true" className="size-[4cqw]" />
            </button>
          </div>
        )}
      </div>

      {errors.length > 0 && (
        <div
          className="flex items-center gap-[0.7cqw] text-destructive text-[3cqw]"
          role="alert"
        >
          <AlertCircleIcon className="size-[3cqw] shrink-0" />
          <span>{errors[0]}</span>
        </div>
      )}
    </div>
  );
}
