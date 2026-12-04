import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AuthShell from "@/components/Auth/AuthShell";
import ResetPasswordForm from "@/components/Auth/ResetPasswordForm";
import styles from "@/components/Auth/auth.module.css";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: {
    absolute: "Admin | Kaputei Motors",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login?error=link");
  }

  return (
    <AuthShell>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Admin access</p>
        <h1 className={styles.title}>Reset password</h1>
        <p className={styles.lede}>
          Choose a new password for your admin account.
        </p>
      </header>

      <ResetPasswordForm />

      <p className={styles.altAction}>
        <Link className={styles.link} href="/admin/login">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
