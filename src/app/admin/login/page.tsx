import type { Metadata } from "next";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import AuthShell from "@/components/Auth/AuthShell";
import LoginForm from "@/components/Auth/LoginForm";
import styles from "@/components/Auth/auth.module.css";
import { safePostLoginPath } from "@/lib/auth/redirects";

export const metadata: Metadata = {
  title: {
    absolute: "Admin | Kaputei Motors",
  },
  robots: {
    index: false,
    follow: false,
  },
};

type LoginPageProps = {
  searchParams: Promise<{
    error?: string | string[];
    next?: string | string[];
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const next = safePostLoginPath(
    Array.isArray(params.next) ? params.next[0] : params.next,
  );
  const error = Array.isArray(params.error) ? params.error[0] : params.error;
  const linkError =
    error === "link"
      ? "That sign-in link is invalid or has expired. Please sign in again."
      : null;

  return (
    <AuthShell
      image={{
        src: "/hero/hero-img1.webp",
        alt: "",
      }}
    >
      <header className={styles.header}>
        <p className={styles.eyebrow}>Admin access</p>
        <h1 className={styles.title}>Sign in</h1>
        <p className={styles.lede}>
          Owner access to the Kaputei Motors dashboard.
        </p>
      </header>

      {linkError ? (
        <p className={styles.error} role="alert">
          <HugeiconsIcon
            icon={AlertCircleIcon}
            size={18}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>{linkError}</span>
        </p>
      ) : null}

      <LoginForm next={next} />
    </AuthShell>
  );
}
