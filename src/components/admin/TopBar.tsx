import Link from "next/link";
import LogoMark from "@/components/Logo/LogoMark";
import { ADMIN_NAV_ITEMS } from "./navigation";
import styles from "./TopBar.module.css";

export default function TopBar() {
  return (
    <header className={styles.topBar}>
      <Link
        href="/admin"
        className={styles.brand}
        aria-label="Kaputei Motors dashboard"
        prefetch={false}
      >
        <LogoMark size={28} />
      </Link>

      <span className={styles.fallback}>Admin</span>
      {ADMIN_NAV_ITEMS.map((item) => (
        <span
          key={item.key}
          className={styles.sectionName}
          data-admin-section={item.key}
        >
          {item.label}
        </span>
      ))}
    </header>
  );
}
