import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/Auth/AuthShell";
import ForgotPasswordForm from "@/components/Auth/ForgotPasswordForm";
import styles from "@/components/Auth/auth.module.css";

export const metadata: Metadata = {
  title: {
    absolute: "Admin | Kaputei Motors",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Admin access</p>
        <h1 className={styles.title}>Forgot password</h1>
        <p className={styles.lede}>
          Enter the email address for your admin account and we will send a
          reset link if it matches.
        </p>
      </header>

      <ForgotPasswordForm />

      <p className={styles.altAction}>
        Remembered it?{" "}
        <Link className={styles.link} href="/admin/login">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
