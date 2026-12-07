"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./FilterDisclosure.module.css";

type FilterDisclosureProps = {
  activeCount: number;
  children: ReactNode;
  className?: string;
};

export default function FilterDisclosure({
  activeCount,
  children,
  className,
}: FilterDisclosureProps) {
  const panelId = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const apply = () => setOpen(media.matches);

    apply();
    media.addEventListener("change", apply);

    return () => media.removeEventListener("change", apply);
  }, []);

  return (
    <div className={cn(styles.disclosure, className)}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span>Filters</span>
        <span className={styles.toggleCount}>
          {activeCount > 0 ? `(${activeCount})` : "All"}
        </span>
      </button>
      <div id={panelId} className={styles.panel} data-open={open || undefined}>
        {children}
      </div>
    </div>
  );
}
