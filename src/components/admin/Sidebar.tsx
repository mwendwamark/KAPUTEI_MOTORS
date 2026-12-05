import Link from "next/link";
import Button from "@/components/Button/Button";
import LogoMark from "@/components/Logo/LogoMark";
import { signOutAction } from "@/lib/auth/actions";
import { cn } from "@/lib/cn";
import AdminNavLink from "./AdminNavLink";
import { ADMIN_NAV_ITEMS } from "./navigation";
import styles from "./Sidebar.module.css";

type SidebarProps = {
  email: string;
  preview?: boolean;
  activeHref?: string;
};

export default function Sidebar({
  email,
  preview = false,
  activeHref,
}: SidebarProps) {
  return (
    <aside
      className={cn(styles.sidebar, preview && styles.preview)}
      data-surface="dark"
      aria-label="Admin sidebar"
    >
      <Link
        href="/admin"
        className={styles.brand}
        aria-label="Kaputei Motors dashboard"
        prefetch={false}
      >
        <LogoMark size={34} />
        <span>Kaputei Motors</span>
      </Link>

      <nav className={styles.nav} aria-label="Admin">
        <ul className={styles.list}>
          {ADMIN_NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <AdminNavLink
                href={item.href}
                label={item.label}
                icon={item.key}
                className={styles.link}
                activeClassName={styles.active}
                forceActive={preview && activeHref === item.href}
              />
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.footer}>
        <p className={styles.email} title={email}>
          {email}
        </p>
        <form action={signOutAction}>
          <Button type="submit" variant="outline" tone="white" fullWidth>
            Sign out
          </Button>
        </form>
      </div>
    </aside>
  );
}
