import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import BottomTabs from "./BottomTabs";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import styles from "./AdminShell.module.css";

type AdminShellProps = {
  children: ReactNode;
  email: string;
  hideBottomTabs?: boolean;
};

export default function AdminShell({
  children,
  email,
  hideBottomTabs = false,
}: AdminShellProps) {
  return (
    <div className={styles.shell} data-admin-shell>
      <Sidebar email={email} />
      <div className={styles.workspace}>
        <TopBar />
        <main
          id="main"
          tabIndex={-1}
          className={cn(styles.content, hideBottomTabs && styles.contentNoTabs)}
        >
          {children}
        </main>
      </div>
      {hideBottomTabs ? null : <BottomTabs />}
    </div>
  );
}
