"use client";

import {
  createContext,
  useContext,
  type ReactNode,
} from "react";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@/lib/cn";
import styles from "./Field.module.css";

type FieldContextValue = {
  id: string;
  describedBy: string | undefined;
  invalid: boolean;
};

const FieldContext = createContext<FieldContextValue | null>(null);

export function useFieldContext(): FieldContextValue | null {
  return useContext(FieldContext);
}

export function mergeDescribedBy(
  ...values: Array<string | undefined>
): string | undefined {
  const ids = values
    .flatMap((value) => (value ? value.split(/\s+/) : []))
    .filter((value): value is string => value.length > 0);

  return ids.length > 0 ? Array.from(new Set(ids)).join(" ") : undefined;
}

type FieldProps = {
  label: ReactNode;
  name: string;
  id?: string;
  hint?: ReactNode;
  error?: string | null;
  required?: boolean;
  className?: string;
  children: ReactNode;
};

export default function Field({
  label,
  name,
  id,
  hint,
  error,
  required = false,
  className,
  children,
}: FieldProps) {
  const fieldId = id ?? `field-${name}`;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = mergeDescribedBy(hintId, errorId);

  return (
    <FieldContext.Provider
      value={{ id: fieldId, describedBy, invalid: Boolean(error) }}
    >
      <div className={cn(styles.field, className)} data-field={name}>
        <label className={styles.label} htmlFor={fieldId}>
          {label}
          {required ? (
            <span className={styles.required} aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        {children}
        {hint ? (
          <p className={styles.hint} id={hintId}>
            {hint}
          </p>
        ) : null}
        {error ? (
          <p className={styles.error} id={errorId} role="alert">
            <HugeiconsIcon
              icon={AlertCircleIcon}
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}
