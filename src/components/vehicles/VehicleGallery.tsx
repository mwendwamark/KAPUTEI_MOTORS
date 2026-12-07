"use client";

import {
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from "react";
import Image from "next/image";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import LogoMark from "@/components/Logo/LogoMark";
import { cn } from "@/lib/cn";
import styles from "./VehicleGallery.module.css";

export type GalleryImage = {
  url: string;
  alt: string | null;
};

export default function VehicleGallery({
  images,
  title,
}: {
  images: GalleryImage[];
  title: string;
}) {
  const [index, setIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const count = images.length;
  const current = images[index];

  function move(delta: number) {
    if (count < 2) {
      return;
    }

    setIndex((value) => Math.min(count - 1, Math.max(0, value + delta)));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];

    if (touch) {
      touchStart.current = { x: touch.clientX, y: touch.clientY };
    }
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    const touch = event.changedTouches[0];

    touchStart.current = null;

    if (!start || !touch) {
      return;
    }

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      move(deltaX < 0 ? 1 : -1);
    }
  }

  if (!current) {
    return (
      <div className={styles.gallery}>
        <div className={styles.mainFrame}>
          <div className={styles.placeholder}>
            <LogoMark size={96} />
            <span className={styles.placeholderText}>
              Photos coming soon
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={styles.gallery}
      onKeyDown={handleKeyDown}
      aria-label="Vehicle photos"
      role="region"
      tabIndex={0}
    >
      <div
        className={styles.mainFrame}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <Image
          key={current.url}
          src={current.url}
          alt={current.alt?.trim() || `${title} photo ${index + 1}`}
          fill
          sizes="(min-width: 1280px) 58vw, (min-width: 1024px) 55vw, 92vw"
          quality={70}
          preload={index === 0}
          fetchPriority={index === 0 ? "high" : "auto"}
          loading={index === 0 ? "eager" : "lazy"}
          className={styles.mainImage}
        />

        <p className={styles.counter} aria-live="polite">
          {index + 1} / {count}
        </p>

        {count > 1 ? (
          <>
            <button
              type="button"
              className={cn(styles.arrow, styles.arrowPrev)}
              onClick={() => move(-1)}
              disabled={index === 0}
              aria-label="Previous photo"
            >
              <HugeiconsIcon
                icon={ArrowLeft01Icon}
                size={20}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              className={cn(styles.arrow, styles.arrowNext)}
              onClick={() => move(1)}
              disabled={index === count - 1}
              aria-label="Next photo"
            >
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={20}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <div className={styles.thumbs} role="group" aria-label="Choose a photo">
          {images.map((image, photoIndex) => (
            <button
              key={image.url}
              type="button"
              className={cn(
                styles.thumb,
                photoIndex === index && styles.thumbSelected,
              )}
              onClick={() => setIndex(photoIndex)}
              aria-label={`Show photo ${photoIndex + 1} of ${count}`}
              aria-pressed={photoIndex === index}
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes="(min-width: 1024px) 13vw, 22vw"
                quality={70}
                loading="lazy"
                className={styles.thumbImage}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
