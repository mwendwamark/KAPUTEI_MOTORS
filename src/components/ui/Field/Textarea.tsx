"use client";

import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import {
  mergeDescribedBy,
  useFieldContext,
} from "./Field";
import styles from "./Field.module.css";

export default function Textarea({
  className,
  id,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const field = useFieldContext();

  return (
    <textarea
      {...props}
      id={id ?? field?.id}
      className={cn(styles.control, styles.textarea, className)}
      aria-describedby={mergeDescribedBy(
        ariaDescribedBy,
        field?.describedBy,
      )}
      aria-invalid={ariaInvalid ?? (field?.invalid ? true : undefined)}
    />
  );
}
