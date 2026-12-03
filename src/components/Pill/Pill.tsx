import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Pill.module.css";

type PillVariant = "purple" | "grey" | "white" | "black";

type PillProps = {
  children: ReactNode;
  variant?: PillVariant;
  className?: string;
};

export default function Pill({
  children,
  variant = "purple",
  className,
}: PillProps) {
  return (
    <span className={cn(styles.pill, styles[variant], className)}>
      {children}
    </span>
  );
}
