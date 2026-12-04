"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import {
  AlertCircleIcon,
  EyeIcon,
  EyeOffIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Button from "@/components/Button/Button";
import { signInAction, type SignInState } from "@/lib/auth/actions";
import styles from "./auth.module.css";

type LoginFormProps = {
  next: string;
};

export default function LoginForm({ next }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(signInAction, {
    error: null,
    email: "",
    next,
  } satisfies SignInState);
  const [showPassword, setShowPassword] = useState(false);
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();

  return (
    <form action={formAction} className={styles.form} noValidate>
      <input type="hidden" name="next" value={next} />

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
          aria-describedby={state.error ? errorId : undefined}
        />
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={passwordId}>
            Password
          </label>
          <Link className={styles.link} href="/admin/forgot-password">
            Forgot password?
          </Link>
        </div>
        <div className={styles.passwordWrap}>
          <input
            className={styles.input}
            id={passwordId}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            maxLength={128}
            required
            aria-describedby={state.error ? errorId : undefined}
          />
          <button
            className={styles.toggle}
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            aria-controls={passwordId}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            <HugeiconsIcon
              icon={showPassword ? EyeOffIcon : EyeIcon}
              size={18}
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <Button
        type="submit"
        variant="solid"
        tone="black"
        fullWidth
        disabled={isPending}
      >
        {isPending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
