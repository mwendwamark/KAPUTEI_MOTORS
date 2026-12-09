"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  CheckIcon,
  Delete02Icon,
  Image01Icon,
  ImageAdd01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Pill from "@/components/Pill/Pill";
import Panel from "@/components/admin/Panel";
import {
  deleteVehicleImage,
  setCoverImage,
  reorderImages,
  uploadVehicleImage,
} from "@/lib/vehicles/actions";
import {
  MAX_ORIGINAL_PHOTO_BYTES,
  MAX_PHOTOS,
} from "@/lib/vehicles/options";
import { compressVehiclePhoto } from "@/lib/vehicles/compress-image";
import styles from "./EditVehiclePhotos.module.css";

type ExistingPhoto = {
  id: string;
  storage_path: string;
  alt: string | null;
  position: number;
  is_cover: boolean;
};

type PendingPhoto = {
  id: string;
  previewUrl: string;
  fileName: string;
  blob: Blob;
  status: "queued" | "uploading" | "done" | "failed";
  error: string | null;
};

type EditVehiclePhotosProps = {
  vehicleId: string;
  initialPhotos: ExistingPhoto[];
};

const STATUS_LABEL: Record<PendingPhoto["status"], string> = {
  queued: "Queued",
  uploading: "Uploading...",
  done: "Uploaded",
  failed: "Upload failed",
};

function isExistingPhoto(
  photo: ExistingPhoto | PendingPhoto,
): photo is ExistingPhoto {
  return "storage_path" in photo;
}

function getPhotoStatus(
  photo: ExistingPhoto | PendingPhoto,
): PendingPhoto["status"] {
  return "status" in photo ? photo.status : "done";
}

function getFileName(photo: ExistingPhoto | PendingPhoto): string {
  return "fileName" in photo ? photo.fileName : photo.alt ?? "Photo";
}

function getPreviewUrl(photo: ExistingPhoto | PendingPhoto): string {
  if (isExistingPhoto(photo)) {
    return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/vehicle-images/${photo.storage_path
      .split("/")
      .map((s) => encodeURIComponent(s))
      .join("/")}`;
  }

  return photo.previewUrl;
}

function getAltText(
  photo: ExistingPhoto | PendingPhoto,
  index: number,
): string {
  if (isExistingPhoto(photo)) {
    return photo.alt ?? `Photo ${index + 1}`;
  }

  return `Photo ${index + 1}: ${photo.fileName}`;
}

export default function EditVehiclePhotos({
  vehicleId,
  initialPhotos,
}: EditVehiclePhotosProps) {
  const [photos, setPhotos] = useState<ExistingPhoto[]>(initialPhotos);
  const router = useRouter();
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([]);
  const [photoNotice, setPhotoNotice] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<"info" | "success" | "error">(
    "info",
  );
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isSettingCover, setIsSettingCover] = useState<string | null>(null);
  const [isReordering, setIsReordering] = useState(false);
  const statusTimerRef = useRef<number | null>(null);
  const pendingIdRef = useRef(0);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  const showStatus = (message: string, type: "info" | "success" | "error") => {
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }

    setStatusMessage(message);
    setStatusType(type);
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
      statusTimerRef.current = null;
    }, 4000);
  };

  const uploadOne = async (photo: PendingPhoto) => {
    const formData = new FormData();
    formData.append("file", photo.blob, photo.fileName);

    try {
      return await uploadVehicleImage(vehicleId, formData);
    } catch {
      return {
        ok: false as const,
        error: "We could not reach the server. Check your connection.",
      };
    }
  };

  const runUploads = async (items: PendingPhoto[]) => {
    if (items.length === 0 || isUploading) {
      return;
    }

    setIsUploading(true);
    let failed = 0;

    for (const photo of items) {
      setPendingPhotos((prev) =>
        prev.map((item) =>
          item.id === photo.id
            ? { ...item, status: "uploading", error: null }
            : item,
        ),
      );
      setUploadMessage(`Uploading ${photo.fileName}...`);

      const result = await uploadOne(photo);

      if (result.ok) {
        const uploaded: ExistingPhoto = {
          id: result.image.id,
          storage_path: result.image.storage_path,
          alt: result.image.alt,
          position: result.image.position,
          is_cover: result.image.is_cover,
        };

        setPhotos((prev) => [...prev, uploaded]);
        setPendingPhotos((prev) =>
          prev.filter((item) => item.id !== photo.id),
        );
        URL.revokeObjectURL(photo.previewUrl);
      } else {
        failed += 1;
        setPendingPhotos((prev) =>
          prev.map((item) =>
            item.id === photo.id
              ? { ...item, status: "failed", error: result.error }
              : item,
          ),
        );
      }
    }

    setIsUploading(false);
    setUploadMessage(
      failed > 0
        ? `${failed} ${failed === 1 ? "photo" : "photos"} failed. Use Retry to try again.`
        : "All photos uploaded.",
    );
  };

  const handleFiles = async (files: File[]) => {
    if (files.length === 0 || isPreparing || isUploading) {
      return;
    }

    const totalExisting = photos.length + pendingPhotos.length;
    const remaining = MAX_PHOTOS - totalExisting;

    if (remaining <= 0) {
      setPhotoNotice(`You can add up to ${MAX_PHOTOS} photos.`);
      return;
    }

    const chosen = files.slice(0, remaining);
    const messages: string[] = [];

    if (files.length > remaining) {
      messages.push(
        `You can add up to ${MAX_PHOTOS} photos. Only the first ${remaining} were added.`,
      );
    }

    setIsPreparing(true);
    setPhotoNotice(null);

    const prepared: PendingPhoto[] = [];

    for (const file of chosen) {
      if (file.type && !file.type.startsWith("image/")) {
        messages.push(`${file.name} is not an image, so it was skipped.`);
        continue;
      }

      if (file.size > MAX_ORIGINAL_PHOTO_BYTES) {
        messages.push(`${file.name} is over 25 MB, so it was skipped.`);
        continue;
      }

      try {
        const compressed = await compressVehiclePhoto(file);
        const previewUrl = URL.createObjectURL(compressed.blob);

        pendingIdRef.current += 1;
        prepared.push({
          id: `pending-${pendingIdRef.current}`,
          previewUrl,
          fileName: file.name,
          blob: compressed.blob,
          status: "queued",
          error: null,
        });
      } catch (error) {
        messages.push(
          `${file.name}: ${
            error instanceof Error
              ? error.message
              : "the photo could not be prepared."
          }`,
        );
      }
    }

    setIsPreparing(false);
    setPhotoNotice(messages.length > 0 ? messages.join(" ") : null);

    if (prepared.length > 0) {
      setPendingPhotos((prev) => [...prev, ...prepared]);
      await runUploads(prepared);
    }
  };

  const retryPhoto = async (id: string) => {
    const photo = pendingPhotos.find((item) => item.id === id);

    if (!photo || isUploading) {
      return;
    }

    setPhotoNotice(null);
    await runUploads([photo]);
  };

  const handleRemove = async (imageId: string, isExisting: boolean) => {
    if (isExisting) {
      const photo = photos.find((p) => p.id === imageId);
      if (!photo) return;

      setIsDeleting(imageId);

      const result = await deleteVehicleImage(imageId);

      setIsDeleting(null);

      if (result.ok) {
        setPhotos((prev) => {
          const next = prev.filter((p) => p.id !== imageId);

          if (
            photo.is_cover &&
            next.length > 0 &&
            !next.some((item) => item.is_cover)
          ) {
            next[0] = { ...next[0], is_cover: true };
          }

          return next;
        });

        if (result.vehicleStatusChanged) {
          showStatus(
            "Vehicle moved to draft because it has no photos.",
            "info",
          );
          router.refresh();
        } else {
          showStatus("Photo removed.", "success");
        }
      } else {
        showStatus(result.error ?? "Could not remove photo.", "error");
      }
    } else {
      const photo = pendingPhotos.find((p) => p.id === imageId);
      if (photo) {
        URL.revokeObjectURL(photo.previewUrl);
      }
      setPendingPhotos((prev) => prev.filter((p) => p.id !== imageId));
      showStatus("Photo removed.", "success");
    }
  };

  const handleMakeCover = async (imageId: string) => {
    setIsSettingCover(imageId);

    const result = await setCoverImage(imageId);

    setIsSettingCover(null);

    if (result.ok) {
      setPhotos((prev) =>
        prev.map((p) => ({
          ...p,
          is_cover: p.id === imageId,
        })),
      );
      showStatus("Cover photo updated.", "success");
    } else {
      showStatus(result.error ?? "Could not update cover.", "error");
    }
  };

  const handleReorder = async (
    previous: ExistingPhoto[],
    orderedIds: string[],
  ) => {
    setIsReordering(true);

    const result = await reorderImages(vehicleId, orderedIds);

    setIsReordering(false);

    if (!result.ok) {
      setPhotos(previous);
      showStatus(result.error ?? "Could not reorder.", "error");
    } else {
      showStatus("Photo moved.", "success");
    }
  };

  const handleMoveEarlier = async (imageId: string) => {
    const index = photos.findIndex((p) => p.id === imageId);
    if (index <= 0) return;

    const previous = photos;
    const newOrder = [...photos];
    const [item] = newOrder.splice(index, 1);
    newOrder.splice(index - 1, 0, item);
    const orderedIds = newOrder.map((p) => p.id);

    setPhotos(newOrder);
    await handleReorder(previous, orderedIds);
  };

  const handleMoveLater = async (imageId: string) => {
    const index = photos.findIndex((p) => p.id === imageId);
    if (index < 0 || index >= photos.length - 1) return;

    const previous = photos;
    const newOrder = [...photos];
    const [item] = newOrder.splice(index, 1);
    newOrder.splice(index + 1, 0, item);
    const orderedIds = newOrder.map((p) => p.id);

    setPhotos(newOrder);
    await handleReorder(previous, orderedIds);
  };

  const allPhotos = [
    ...photos.map((p) => ({ photo: p, isExisting: true })),
    ...pendingPhotos.map((p) => ({ photo: p, isExisting: false })),
  ];

  const totalPhotos = allPhotos.length;
  const actionsDisabled = Boolean(
    isDeleting ||
      isSettingCover ||
      isReordering ||
      isUploading ||
      isPreparing,
  );

  return (
    <Panel title="Photos">
      {statusMessage && (
        <p
          className={`${styles.statusMessage} ${styles[statusType]}`}
          role="status"
          aria-live="polite"
        >
          {statusMessage}
        </p>
      )}

      <div className={styles.photosSection}>
        {allPhotos.length > 0 ? (
          <ul className={styles.photoGrid}>
            {allPhotos.map(({ photo, isExisting }, index) => {
              const isCover = isExisting && (photo as ExistingPhoto).is_cover;
              const photoStatus = getPhotoStatus(photo);
              const fileName = getFileName(photo);

              return (
                <li
                  key={photo.id}
                  className={`${styles.photoCard} ${isCover ? styles.isCover : ""}`}
                  data-state={photoStatus}
                >
                  <div className={styles.photoThumbWrap}>
                    {isCover && (
                      <span className={styles.coverPill}>
                        <Pill variant="black">Cover</Pill>
                      </span>
                    )}
                    {isExisting ? (
                      <Image
                        className={styles.photoThumb}
                        src={getPreviewUrl(photo)}
                        alt={getAltText(photo, index)}
                        width={320}
                        height={240}
                        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                        quality={70}
                      />
                    ) : (
                      <>
                        {/* Blob previews cannot be optimised by next/image, so a plain img is intentional here. */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          className={styles.photoThumb}
                          src={getPreviewUrl(photo)}
                          alt={getAltText(photo, index)}
                        />
                      </>
                    )}
                    <span className={styles.photoState}>
                      {STATUS_LABEL[photoStatus]}
                    </span>
                  </div>

                  <p className={styles.photoName} title={fileName}>
                    {fileName}
                  </p>

                  {!isExisting && "error" in photo && photo.error && (
                    <p className={styles.photoError}>{photo.error}</p>
                  )}

                  {!isExisting && photoStatus === "failed" && (
                    <button
                      type="button"
                      className={styles.retryButton}
                      onClick={() => retryPhoto(photo.id)}
                      disabled={isUploading}
                    >
                      Retry
                    </button>
                  )}

                  <div className={styles.photoActions}>
                    {isExisting && !isCover && (
                      <button
                        type="button"
                        className={styles.photoAction}
                        onClick={() => handleMakeCover(photo.id)}
                        disabled={actionsDisabled}
                      >
                        <HugeiconsIcon
                          icon={CheckIcon}
                          size={14}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        Make cover
                      </button>
                    )}

                    {isExisting && (
                      <>
                        <button
                          type="button"
                          className={styles.photoAction}
                          onClick={() => handleMoveEarlier(photo.id)}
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
                          onClick={() => handleMoveLater(photo.id)}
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
                      </>
                    )}

                    <button
                      type="button"
                      className={styles.removeAction}
                      onClick={() => handleRemove(photo.id, isExisting)}
                      disabled={actionsDisabled}
                    >
                      <HugeiconsIcon
                        icon={Delete02Icon}
                        size={14}
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={styles.noPhotos}>No photos yet.</p>
        )}

        <p className={styles.progress} role="status" aria-live="polite">
          {uploadMessage}
        </p>

        <div
          className={styles.dropzone}
          onDragOver={(e) => {
            e.preventDefault();
            e.currentTarget.dataset.active = "true";
          }}
          onDragLeave={(e) => {
            if (
              e.relatedTarget instanceof Node &&
              e.currentTarget.contains(e.relatedTarget)
            ) {
              return;
            }
            e.currentTarget.dataset.active = "false";
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.dataset.active = "false";
            const files = Array.from(e.dataTransfer.files);
            handleFiles(files);
          }}
        >
          <input
            className={styles.fileInput}
            id="vehicle-photos-edit"
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              event.target.value = "";
              handleFiles(files);
            }}
            disabled={isPreparing || isUploading}
          />
          <label className={styles.dropLabel} htmlFor="vehicle-photos-edit">
            <HugeiconsIcon
              icon={ImageAdd01Icon}
              size={28}
              strokeWidth={1.4}
              aria-hidden="true"
            />
            <span className={styles.dropTitle}>
              {isPreparing
                ? "Preparing photos..."
                : isUploading
                  ? "Uploading photos..."
                  : "Add more photos"}
            </span>
            <span className={styles.dropText}>or drag and drop them here</span>
          </label>
          <p className={styles.dropHint}>
            JPEG, PNG, WebP or AVIF. Up to {MAX_PHOTOS} photos total. Originals
            over 25 MB are skipped; the rest are resized and uploaded
            automatically.
          </p>
        </div>

        {photoNotice && (
          <p className={styles.photoNotice} role="alert">
            <HugeiconsIcon
              icon={Image01Icon}
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <span>{photoNotice}</span>
          </p>
        )}

        {totalPhotos > 0 && (
          <p className={styles.photoCount} aria-live="polite">
            {totalPhotos} of {MAX_PHOTOS} photos
          </p>
        )}
      </div>
    </Panel>
  );
}
