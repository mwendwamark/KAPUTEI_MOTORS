import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Panel.module.css";

type PanelProps = {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

export default function Panel({
  title,
  action,
  children,
  className,
}: PanelProps) {
  return (
    <section className={cn(styles.panel, className)}>
      {title ? (
        <header className={styles.head}>
          <h2 className={styles.title}>{title}</h2>
          {action ? <div className={styles.action}>{action}</div> : null}
        </header>
      ) : null}
      <div className={cn(styles.body, !title && styles.bodyOnly)}>
        {children}
      </div>
    </section>
  );
}
