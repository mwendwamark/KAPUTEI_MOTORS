import Link from "next/link";
import { cn } from "@/lib/cn";
import type { VehicleStatus } from "@/lib/admin/types";
import styles from "./VehicleStatusFilter.module.css";

const FILTERS: Array<{ label: string; value?: VehicleStatus }> = [
  { label: "All" },
  { label: "Available", value: "available" },
  { label: "Reserved", value: "reserved" },
  { label: "Sold", value: "sold" },
  { label: "Draft", value: "draft" },
];

type VehicleStatusFilterProps = {
  active?: VehicleStatus;
};

export default function VehicleStatusFilter({
  active,
}: VehicleStatusFilterProps) {
  return (
    <nav className={styles.filters} aria-label="Filter vehicles by status">
      {FILTERS.map((filter) => {
        const isActive = active === filter.value;
        const href = filter.value
          ? `/admin/vehicles?status=${filter.value}`
          : "/admin/vehicles";

        return (
          <Link
            key={filter.label}
            href={href}
            prefetch={false}
            className={cn(styles.chip, isActive && styles.active)}
            aria-current={isActive ? "page" : undefined}
          >
            {filter.label}
          </Link>
        );
      })}
    </nav>
  );
}
