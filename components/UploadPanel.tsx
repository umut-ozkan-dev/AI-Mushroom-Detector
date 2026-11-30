"use client";

import { useCallback, useId, useRef, useState, type DragEvent } from "react";

type UploadPanelProps = {
  file: File | null;
  previewUrl: string | null;
  onFileSelect: (file: File | null) => void;
  onInvalidFile: () => void;
  onIdentify: () => void;
  identifying: boolean;
  error: string | null;
};

function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}

function UploadIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className="text-muted"
    >
      <path
        d="M12 16V4m0 0l-4 4m4-4l4 4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

const primaryButtonClass =
  "inline-flex cursor-pointer items-center justify-center rounded-[8px] bg-forest px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-60";

export function UploadPanel({
  file,
  previewUrl,
  onFileSelect,
  onInvalidFile,
  onIdentify,
  identifying,
  error,
}: UploadPanelProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const pickFile = useCallback(
    (next: File | null) => {
      if (!next) {
        onFileSelect(null);
        return;
      }
      if (!isImageFile(next)) {
        onInvalidFile();
        return;
      }
      onFileSelect(next);
    },
    [onFileSelect, onInvalidFile],
  );

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const dropped = e.dataTransfer.files[0];
      if (!dropped) return;
      pickFile(dropped);
    },
    [pickFile],
  );

  const openPicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const fileInput = (
    <input
      ref={inputRef}
      id={inputId}
      type="file"
      accept="image/*"
      className="sr-only"
      onChange={(e) => {
        const chosen = e.target.files?.[0] ?? null;
        pickFile(chosen);
        e.target.value = "";
      }}
    />
  );

  if (!previewUrl) {
    return (
      <div>
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            openPicker();
          }}
          className={`flex min-h-[240px] cursor-pointer flex-col items-center justify-center rounded-[8px] border border-dashed border-drop-border bg-well px-6 py-10 transition-colors ${
            dragOver ? "border-forest bg-[#f0f4f2]" : ""
          }`}
        >
          <UploadIcon />
          <p className="mt-3 text-[15px] text-ink">Drag a photo here</p>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              openPicker();
            }}
            className={`mt-4 ${primaryButtonClass}`}
          >
            Upload photo
          </button>
        </label>
        {fileInput}
        {error && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col items-center gap-4">
        <div className="flex w-full items-center justify-center rounded-[8px] bg-well p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Selected mushroom photo"
            className="max-h-[360px] w-full object-contain"
          />
        </div>
        {file && (
          <p className="w-full truncate text-[13px] text-muted" title={file.name}>
            {file.name}
          </p>
        )}
        <div className="flex w-full flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={identifying}
            onClick={onIdentify}
            className={primaryButtonClass}
          >
            {identifying ? "Identifying…" : "Identify"}
          </button>
          <button
            type="button"
            disabled={identifying}
            onClick={openPicker}
            className="cursor-pointer text-sm text-forest hover:text-forest-deep disabled:cursor-not-allowed disabled:opacity-60"
          >
            Choose another
          </button>
        </div>
        {identifying && (
          <p className="w-full text-[15px] text-muted" role="status">
            Comparing the photo with field references…
          </p>
        )}
      </div>
      {fileInput}
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}