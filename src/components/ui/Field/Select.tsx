"use client";

import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import {
  mergeDescribedBy,
  useFieldContext,
} from "./Field";
import styles from "./Field.module.css";

export default function Select({
  className,
  id,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  const field = useFieldContext();

  return (
    <select
      {...props}
      id={id ?? field?.id}
      className={cn(styles.control, styles.select, className)}
      aria-describedby={mergeDescribedBy(
        ariaDescribedBy,
        field?.describedBy,
      )}
      aria-invalid={ariaInvalid ?? (field?.invalid ? true : undefined)}
    >
      {children}
    </select>
  );
}
