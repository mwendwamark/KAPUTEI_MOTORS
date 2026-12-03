"use client";

import Image from "next/image";
import type { FocusEvent, KeyboardEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  PauseIcon,
  PlayIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Button from "@/components/Button/Button";
import Container from "@/components/Container/Container";
import { cn } from "@/lib/cn";
import type { HeroSlide } from "@/data/heroSlides";
import styles from "./HeroSlider.module.css";

const AUTOPLAY_MS = 6000;
const SWIPE_THRESHOLD = 45;

const mileageFormatter = new Intl.NumberFormat("en-KE");
const priceFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0,
});

type HeroSliderProps = {
  slides: readonly HeroSlide[];
  children: ReactNode;
};

type IdleHandle = {
  kind: "idle" | "timeout";
  id: number;
};

function scheduleIdle(callback: () => void): IdleHandle {
  if (typeof window.requestIdleCallback === "function") {
    return {
      kind: "idle",
      id: window.requestIdleCallback(callback, { timeout: 2000 }),
    };
  }

  return { kind: "timeout", id: window.setTimeout(callback, 200) };
}

function cancelIdle(handle: IdleHandle) {
  if (handle.kind === "idle") {
    window.cancelIdleCallback(handle.id);
  } else {
    window.clearTimeout(handle.id);
  }
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export default function HeroSlider({ slides, children }: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [mountedCount, setMountedCount] = useState(1);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  const total = slides.length;
  const activeSlide = slides[activeIndex];
  const autoplayPaused =
    reducedMotion !== false || userPaused || hovered || focusWithin;
  const pausePressed = reducedMotion === true || userPaused;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);

    update();
    query.addEventListener("change", update);

    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const mountSecondSlide = () => {
      setMountedCount((count) => Math.max(count, 2));
    };

    if (document.readyState === "complete") {
      const handle = scheduleIdle(mountSecondSlide);
      return () => cancelIdle(handle);
    }

    let handle: IdleHandle | undefined;
    const handleLoad = () => {
      handle = scheduleIdle(mountSecondSlide);
    };

    window.addEventListener("load", handleLoad, { once: true });

    return () => {
      window.removeEventListener("load", handleLoad);
      if (handle) {
        cancelIdle(handle);
      }
    };
  }, []);

  useEffect(() => {
    if (activeIndex < 1) {
      return;
    }

    const handle = scheduleIdle(() => {
      setMountedCount((count) => Math.max(count, 3));
    });

    return () => cancelIdle(handle);
  }, [activeIndex]);

  useEffect(() => {
    if (autoplayPaused) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % total);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [autoplayPaused, total, activeIndex]);

  const goTo = (index: number) => {
    const nextIndex = (index + total) % total;
    setActiveIndex(nextIndex);
    setMountedCount((count) => Math.max(count, nextIndex + 1));
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    if (
      event.target instanceof Element &&
      event.target.closest("[data-hero-controls]")
    ) {
      return;
    }

    pointerStart.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;

    if (!start) {
      return;
    }

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;

    if (
      Math.abs(deltaX) >= SWIPE_THRESHOLD &&
      Math.abs(deltaX) > Math.abs(deltaY)
    ) {
      goTo(activeIndex + (deltaX < 0 ? 1 : -1));
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      !(event.target instanceof Element) ||
      !event.target.closest("[data-hero-controls]")
    ) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setFocusWithin(false);
    }
  };

  return (
    <>
      <div className={styles.media}>
        {slides.map((slide, index) =>
          index < mountedCount ? (
            <div
              key={slide.id}
              className={cn(
                styles.imageLayer,
                index === activeIndex && styles.imageActive,
              )}
              aria-hidden={index === activeIndex ? undefined : true}
            >
              <Image
                className={styles.image}
                src={slide.image}
                alt={slide.alt}
                fill
                priority={index === 0}
                fetchPriority={index === 0 ? "high" : undefined}
                loading={index === 0 ? undefined : "eager"}
                sizes="100vw"
                quality={70}
              />
            </div>
          ) : null,
        )}
        <div className={styles.overlay} aria-hidden="true" />
      </div>

      <Container className={styles.inner}>
        <div
          className={styles.slider}
          role="region"
          aria-roledescription="carousel"
          aria-label="Featured vehicles"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocusWithin(true)}
          onBlur={handleBlur}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStart.current = null;
          }}
          onKeyDown={handleKeyDown}
        >
          <div className={styles.contentColumn}>
            <div className={styles.staticCopy}>{children}</div>

            <div className={styles.slides}>
              {slides.map((slide, index) => {
                const isActive = index === activeIndex;

                return (
                  <div
                    key={slide.id}
                    className={cn(styles.slide, isActive && styles.slideActive)}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${index + 1} of ${total}`}
                    aria-hidden={isActive ? undefined : true}
                    inert={!isActive}
                  >
                    <h2 className={styles.vehicle}>{slide.vehicle}</h2>
                    <p className={styles.summary}>{slide.summary}</p>

                    <div className={styles.meta}>
                      <span>{slide.year}</span>
                      <span className={styles.separator} aria-hidden="true">
                        ·
                      </span>
                      <span>{mileageFormatter.format(slide.mileage)} km</span>
                      <span className={styles.separator} aria-hidden="true">
                        ·
                      </span>
                      <span>{slide.transmission}</span>
                      <span className={styles.separator} aria-hidden="true">
                        ·
                      </span>
                      <span>{priceFormatter.format(slide.price)}</span>
                    </div>

                    <div className={styles.actions}>
                      <Button
                        href={`/inventory/${slide.id}`}
                        prefetch={false}
                        variant="outline"
                        tone="white"
                        icon={ArrowRight01Icon}
                        iconPosition="after"
                      >
                        View vehicle
                      </Button>
                      <Button
                        href="/inventory"
                        prefetch={false}
                        variant="solid"
                        tone="purple"
                      >
                        Browse inventory
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={styles.controls} data-hero-controls>
            <button
              type="button"
              className={styles.controlButton}
              aria-label="Previous vehicle"
              onClick={() => goTo(activeIndex - 1)}
            >
              <HugeiconsIcon
                icon={ArrowLeft01Icon}
                size={18}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              className={styles.controlButton}
              aria-label="Next vehicle"
              onClick={() => goTo(activeIndex + 1)}
            >
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={18}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>

            <div className={styles.progress} aria-hidden="true">
              {slides.map((slide, index) => (
                <span
                  key={slide.id}
                  className={cn(
                    styles.dash,
                    index === activeIndex && styles.dashActive,
                  )}
                />
              ))}
            </div>

            <p className={styles.counter} aria-hidden="true">
              <span>{pad(activeIndex + 1)}</span>
              <span className={styles.counterDivider}>—</span>
              <span>{pad(total)}</span>
            </p>

            <button
              type="button"
              className={styles.controlButton}
              aria-label={
                reducedMotion === true
                  ? "Slideshow autoplay disabled"
                  : userPaused
                    ? "Play slideshow"
                    : "Pause slideshow"
              }
              aria-pressed={pausePressed}
              disabled={reducedMotion === true}
              onClick={() => setUserPaused((paused) => !paused)}
            >
              <HugeiconsIcon
                icon={pausePressed ? PlayIcon : PauseIcon}
                size={18}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
          </div>

          <p
            className={styles.srOnly}
            aria-live={autoplayPaused ? "polite" : "off"}
            aria-atomic="true"
          >
            {`Vehicle ${activeIndex + 1} of ${total}: ${activeSlide.vehicle}`}
          </p>
        </div>
      </Container>
    </>
  );
}
