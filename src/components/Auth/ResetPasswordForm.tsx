"use client";

import { useActionState, useId } from "react";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Button from "@/components/Button/Button";
import {
  resetPasswordAction,
  type ResetPasswordState,
} from "@/lib/auth/actions";
import styles from "./auth.module.css";

export default function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(resetPasswordAction, {
    error: null,
  } satisfies ResetPasswordState);
  const passwordId = useId();
  const confirmPasswordId = useId();
  const helpId = useId();
  const errorId = useId();

  return (
    <form action={formAction} className={styles.form} noValidate>
      {state.error ? (
        <p className={styles.error} id={errorId} role="alert">
          <HugeiconsIcon
            icon={AlertCircleIcon}
            size={18}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>{state.error}</span>
        </p>
      ) : null}

      <div className={styles.field}>
        <label className={styles.label} htmlFor={passwordId}>
          New password
        </label>
        <input
          className={styles.input}
          id={passwordId}
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          required
          aria-describedby={`${helpId}${state.error ? ` ${errorId}` : ""}`}
        />
        <p className={styles.help} id={helpId}>
          Use at least 12 characters.
        </p>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={confirmPasswordId}>
          Confirm new password
        </label>
        <input
          className={styles.input}
          id={confirmPasswordId}
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          required
          aria-describedby={state.error ? errorId : undefined}
        />
      </div>

      <Button
        type="submit"
        variant="solid"
        tone="black"
        fullWidth
        disabled={isPending}
      >
        {isPending ? "Updating..." : "Update password"}
      </Button>
    </form>
  );
}
