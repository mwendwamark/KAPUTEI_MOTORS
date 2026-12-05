import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./PageHeader.module.css";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  action?: ReactNode;
  headingLevel?: 1 | 2;
  className?: string;
};

export default function PageHeader({
  eyebrow,
  title,
  action,
  headingLevel = 1,
  className,
}: PageHeaderProps) {
  const Heading = headingLevel === 2 ? "h2" : "h1";

  return (
    <header className={cn(styles.header, className)}>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <Heading className={styles.title}>{title}</Heading>
      </div>
      {action ? <div className={styles.action}>{action}</div> : null}
    </header>
  );
}
