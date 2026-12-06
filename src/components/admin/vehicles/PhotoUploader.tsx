"use client";

import { useState, type DragEvent } from "react";
import {
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  ImageAdd01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Pill from "@/components/Pill/Pill";
import { MAX_PHOTOS } from "@/lib/vehicles/options";
import styles from "./AddVehicleForm.module.css";

export type PhotoItem = {
  id: string;
  previewUrl: string;
  fileName: string;
  blob: Blob;
  status: "queued" | "uploading" | "done" | "failed";
  error: string | null;
};

const STATUS_LABEL: Record<PhotoItem["status"], string> = {
  queued: "Queued",
  uploading: "Uploading...",
  done: "Uploaded",
  failed: "Upload failed",
};

type PhotoUploaderProps = {
  photos: PhotoItem[];
  busy: boolean;
  locked: boolean;
  isPreparing: boolean;
  notice: string | null;
  onFiles: (files: File[]) => void;
  onRemove: (id: string) => void;
  onMakeCover: (id: string) => void;
  onMoveEarlier: (id: string) => void;
  onMoveLater: (id: string) => void;
  onRetry: (id: string) => void;
};

export default function PhotoUploader({
  photos,
  busy,
  locked,
  isPreparing,
  notice,
  onFiles,
  onRemove,
  onMakeCover,
  onMoveEarlier,
  onMoveLater,
  onRetry,
}: PhotoUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const inputDisabled = busy || isPreparing;

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);

    if (inputDisabled) {
      return;
    }

    const files = Array.from(event.dataTransfer.files);
    onFiles(files);
  };

  return (
    <div className={styles.photos}>
      <div
        className={styles.dropzone}
        data-active={dragActive}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!inputDisabled) {
            setDragActive(true);
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!inputDisabled) {
            setDragActive(true);
          }
        }}
        onDragLeave={(event) => {
          if (
            event.relatedTarget instanceof Node &&
            event.currentTarget.contains(event.relatedTarget)
          ) {
            return;
          }

          setDragActive(false);
        }}
        onDrop={handleDrop}
      >
        <input
          className={styles.fileInput}
          id="vehicle-photos"
          type="file"
          accept="image/*"
          multiple
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            onFiles(files);
          }}
          disabled={inputDisabled}
        />
        <label className={styles.dropLabel} htmlFor="vehicle-photos">
          <HugeiconsIcon
            icon={ImageAdd01Icon}
            size={28}
            strokeWidth={1.4}
            aria-hidden="true"
          />
          <span className={styles.dropTitle}>
            {isPreparing ? "Preparing photos..." : "Choose photos"}
          </span>
          <span className={styles.dropText}>
            or drag and drop them here
          </span>
        </label>
        <p className={styles.dropHint}>
          JPEG, PNG, WebP or AVIF. Up to {MAX_PHOTOS} photos. Originals over
          25 MB are skipped; the rest are resized before upload.
        </p>
      </div>

      {notice ? (
        <p className={styles.photoNotice} role="alert">
          <HugeiconsIcon
            icon={AlertCircleIcon}
            size={16}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>{notice}</span>
        </p>
      ) : null}

      {photos.length > 0 ? (
        <ul className={styles.photoGrid}>
          {photos.map((photo, index) => {
            const actionsDisabled = busy || locked;

            return (
              <li
                key={photo.id}
                className={styles.photoCard}
                data-state={photo.status}
              >
                <div className={styles.photoThumbWrap}>
                  {index === 0 ? (
                    <span className={styles.coverPill}>
                      <Pill variant="black">Cover</Pill>
                    </span>
                  ) : null}
                  {/* The preview is a local object URL, so a plain img keeps it
                      out of the image optimiser. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className={styles.photoThumb}
                    src={photo.previewUrl}
                    alt={`Photo ${index + 1}: ${photo.fileName}`}
                  />
                  <span className={styles.photoState}>
                    {STATUS_LABEL[photo.status]}
                  </span>
                </div>

                <p className={styles.photoName} title={photo.fileName}>
                  {photo.fileName}
                </p>

                {photo.error ? (
                  <p className={styles.photoError}>{photo.error}</p>
                ) : null}

                {photo.status === "failed" ? (
                  <button
                    type="button"
                    className={styles.retryButton}
                    onClick={() => onRetry(photo.id)}
                    disabled={busy}
                  >
                    Retry
                  </button>
                ) : null}

                <div className={styles.photoActions}>
                  <button
                    type="button"
                    className={styles.photoAction}
                    onClick={() => onMakeCover(photo.id)}
                    disabled={actionsDisabled || index === 0}
                  >
                    Make cover
                  </button>
                  <button
                    type="button"
                    className={styles.photoAction}
                    onClick={() => onMoveEarlier(photo.id)}
                    disabled={actionsDisabled || index === 0}
                  >
                    <HugeiconsIcon
                      icon={ArrowUp01Icon}
                      size={14}
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    Move earlier
                  </button>
                  <button
                    type="button"
                    className={styles.photoAction}
                    onClick={() => onMoveLater(photo.id)}
                    disabled={
                      actionsDisabled || index === photos.length - 1
                    }
                  >
                    <HugeiconsIcon
                      icon={ArrowDown01Icon}
                      size={14}
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    Move later
                  </button>
                  <button
                    type="button"
                    className={styles.removeAction}
                    onClick={() => onRemove(photo.id)}
                    disabled={actionsDisabled}
                  >
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={styles.noPhotos}>No photos selected yet.</p>
      )}
    </div>
  );
}
