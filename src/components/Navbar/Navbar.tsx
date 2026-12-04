"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Button from "@/components/Button/Button";
import Container from "@/components/Container/Container";
import LogoMark from "@/components/Logo/LogoMark";
import { cn } from "@/lib/cn";
import styles from "./Navbar.module.css";

type NavbarVariant = "light-links" | "dark-links";

type NavbarProps = {
  variant?: NavbarVariant;
  className?: string;
};

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Inventory", href: "/inventory" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar({
  variant = "dark-links",
  className,
}: NavbarProps) {
  const pathname = usePathname();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const isLightLinks = variant === "light-links";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const trigger = menuButtonRef.current;
    document.body.style.overflow = "hidden";

    const overlay = overlayRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusables = overlay
      ? Array.from(
          overlay.querySelectorAll<HTMLElement>(focusableSelector),
        )
      : [];

    focusables[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }

      if (event.key !== "Tab" || focusables.length === 0) {
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      trigger?.focus();
    };
  }, [open]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 900px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setOpen(false);
      }
    };

    desktop.addEventListener("change", handleChange);

    return () => desktop.removeEventListener("change", handleChange);
  }, []);

  return (
    <header
      className={cn(
        styles.navbar,
        isLightLinks ? styles.lightLinks : styles.darkLinks,
        className,
      )}
      data-surface={isLightLinks ? "dark" : undefined}
    >
      <Container className={styles.inner}>
        <Link
          className={styles.wordmark}
          href="/"
          aria-label="Kaputei Motors home"
        >
          <LogoMark size={44} />
          <span>Kaputei Motors</span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Primary">
          <ul className={styles.links}>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  className={styles.link}
                  href={item.href}
                  prefetch={item.href === "/" ? undefined : false}
                  aria-current={isActive(item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <div className={styles.desktopCall}>
            <Button
              href="/contact"
              prefetch={false}
              variant="solid"
              tone={isLightLinks ? "white" : "black"}
            >
              Call us
            </Button>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-controls={menuId}
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
          >
            <span>Menu</span>
            <HugeiconsIcon
              icon={Menu01Icon}
              size={20}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
        </div>
      </Container>

      {open ? (
        <div
          ref={overlayRef}
          id={menuId}
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          data-surface="dark"
        >
          <Container className={styles.overlayContainer}>
            <div className={styles.overlayTop}>
              <Link
                className={styles.overlayWordmark}
                href="/"
                aria-label="Kaputei Motors home"
                onClick={() => setOpen(false)}
              >
                <LogoMark size={44} />
                <span>Kaputei Motors</span>
              </Link>
              <button
                type="button"
                className={styles.closeButton}
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  size={24}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
            </div>

            <nav className={styles.overlayNav} aria-label="Mobile">
              <ul className={styles.overlayLinks}>
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link
                      className={styles.overlayLink}
                      href={item.href}
                      prefetch={item.href === "/" ? undefined : false}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className={styles.overlayFooter}>
              <Button
                href="/contact"
                prefetch={false}
                variant="solid"
                tone="white"
                className={styles.overlayCall}
                onClick={() => setOpen(false)}
              >
                Call us
              </Button>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
