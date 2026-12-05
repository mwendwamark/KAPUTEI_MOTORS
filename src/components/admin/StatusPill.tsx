import Pill from "@/components/Pill/Pill";
import type { VehicleStatus } from "@/lib/admin/types";
import styles from "./StatusPill.module.css";

const STATUS_MAP = {
  available: { label: "Available", variant: "purple" },
  reserved: { label: "Reserved", variant: "grey" },
  sold: { label: "Sold", variant: "black" },
  draft: { label: "Draft", variant: "white" },
} as const;

type StatusPillProps = {
  status: VehicleStatus;
};

export default function StatusPill({ status }: StatusPillProps) {
  const item = STATUS_MAP[status];

  return (
    <Pill variant={item.variant} className={styles.status}>
      {item.label}
    </Pill>
  );
}
