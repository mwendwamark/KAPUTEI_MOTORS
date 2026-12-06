"use client";

import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import {
  mergeDescribedBy,
  useFieldContext,
} from "./Field";
import styles from "./Field.module.css";

export default function Input({
  className,
  id,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  const field = useFieldContext();

  return (
    <input
      {...props}
      id={id ?? field?.id}
      className={cn(styles.control, className)}
      aria-describedby={mergeDescribedBy(
        ariaDescribedBy,
        field?.describedBy,
      )}
      aria-invalid={ariaInvalid ?? (field?.invalid ? true : undefined)}
    />
  );
}
