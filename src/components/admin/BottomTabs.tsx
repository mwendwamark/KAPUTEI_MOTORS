import { cn } from "@/lib/cn";
import AdminNavLink from "./AdminNavLink";
import { ADMIN_NAV_ITEMS } from "./navigation";
import styles from "./BottomTabs.module.css";

type BottomTabsProps = {
  preview?: boolean;
  activeHref?: string;
};

export default function BottomTabs({
  preview = false,
  activeHref,
}: BottomTabsProps) {
  return (
    <nav
      className={cn(styles.bottomTabs, preview && styles.preview)}
      aria-label="Admin"
      data-admin-bottom-tabs
    >
      {ADMIN_NAV_ITEMS.map((item) => (
        <AdminNavLink
          key={item.href}
          href={item.href}
          label={item.label}
          icon={item.key}
          className={styles.tab}
          activeClassName={styles.active}
          iconSize={20}
          forceActive={preview && activeHref === item.href}
        />
      ))}
    </nav>
  );
}
