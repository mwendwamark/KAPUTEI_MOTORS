"use client";

import { useActionState, useId } from "react";
import { CheckmarkCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Button from "@/components/Button/Button";
import {
  forgotPasswordAction,
  type ForgotPasswordState,
} from "@/lib/auth/actions";
import styles from "./auth.module.css";

export default function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(forgotPasswordAction, {
    message: null,
    email: "",
  } satisfies ForgotPasswordState);
  const emailId = useId();

  return (
    <form action={formAction} className={styles.form} noValidate>
      <div className={styles.field}>
        <label className={styles.label} htmlFor={emailId}>
          Email
        </label>
        <input
          className={styles.input}
          id={emailId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          defaultValue={state.email}
          maxLength={254}
          required
        />
      </div>

      <Button
        type="submit"
        variant="solid"
        tone="black"
        fullWidth
        disabled={isPending}
      >
        {isPending ? "Sending..." : "Send reset link"}
      </Button>

      {state.message ? (
        <p className={styles.success} role="status">
          <HugeiconsIcon
            icon={CheckmarkCircleIcon}
            size={18}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>{state.message}</span>
        </p>
      ) : null}
    </form>
  );
}
