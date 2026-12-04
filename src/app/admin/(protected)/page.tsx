import type { Metadata } from "next";
import { Logout01Icon } from "@hugeicons/core-free-icons";
import Button from "@/components/Button/Button";
import LogoMark from "@/components/Logo/LogoMark";
import { signOutAction } from "@/lib/auth/actions";
import styles from "./dashboard.module.css";

export const metadata: Metadata = {
  title: {
    absolute: "Admin | Kaputei Motors",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminDashboardPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <LogoMark size={40} />
          <span>Kaputei Motors</span>
        </div>

        <form action={signOutAction}>
          <Button
            type="submit"
            variant="outline"
            tone="black"
            icon={Logout01Icon}
            iconPosition="before"
          >
            Sign out
          </Button>
        </form>
      </header>

      <main id="main" className={styles.main} tabIndex={-1}>
        <div className={styles.inner}>
          <p className={styles.eyebrow}>Admin</p>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.comingSoon}>Coming soon</p>
        </div>
      </main>
    </div>
  );
}
