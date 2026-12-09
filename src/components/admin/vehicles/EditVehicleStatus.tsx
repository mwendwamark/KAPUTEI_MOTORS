"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button/Button";
import StatusPill from "@/components/admin/StatusPill";
import { setVehicleStatus } from "@/lib/vehicles/actions";
import type { VehicleStatus } from "@/lib/admin/types";
import styles from "./EditVehicleStatus.module.css";

type VehicleWithStatus = {
  id: string;
  status: VehicleStatus;
  slug: string;
};

type EditVehicleStatusProps = {
  vehicle: VehicleWithStatus;
};

const STATUS_BUTTONS: Record<
  VehicleStatus,
  Array<{
    label: string;
    status: VehicleStatus;
    variant: "solid" | "outline";
    primary?: boolean;
  }>
> = {
  draft: [
    { label: "Publish", status: "available", variant: "solid", primary: true },
  ],
  available: [
    { label: "Mark reserved", status: "reserved", variant: "outline" },
    { label: "Mark sold", status: "sold", variant: "outline" },
    { label: "Move to draft", status: "draft", variant: "outline" },
  ],
  reserved: [
    { label: "Mark available", status: "available", variant: "outline" },
    { label: "Mark sold", status: "sold", variant: "outline" },
    { label: "Move to draft", status: "draft", variant: "outline" },
  ],
  sold: [
    { label: "Mark available", status: "available", variant: "solid", primary: true },
  ],
};

export default function EditVehicleStatus({ vehicle }: EditVehicleStatusProps) {
  const router = useRouter();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<"success" | "error">("success");
  const [pendingStatus, setPendingStatus] = useState<VehicleStatus | null>(null);

  const handleStatusChange = async (newStatus: VehicleStatus) => {
    setPendingStatus(newStatus);
    setStatusMessage(null);

    const result = await setVehicleStatus(vehicle.id, newStatus);

    setPendingStatus(null);

    if (result.ok) {
      setStatusMessage(`Status updated to ${newStatus}.`);
      setStatusType("success");
      router.refresh();
    } else {
      setStatusMessage(result.error ?? "Could not update status.");
      setStatusType("error");
    }
  };

  const buttons = STATUS_BUTTONS[vehicle.status] ?? [];

  return (
    <div className={styles.container}>
      <div className={styles.currentStatus}>
        <span className={styles.label}>Current status:</span>
        <StatusPill status={vehicle.status} />
      </div>

      <div className={styles.buttonGroup} role="group" aria-label="Change vehicle status">
        {buttons.map((button) => {
          const isPrimary = button.primary;
          const isPendingForThis = pendingStatus === button.status;

          return (
            <Button
              key={button.status}
              type="button"
              variant={isPrimary ? "solid" : button.variant}
              tone="black"
              className={styles.statusButton}
              onClick={() => handleStatusChange(button.status)}
              disabled={pendingStatus !== null}
              aria-busy={isPendingForThis}
            >
              {isPendingForThis ? "Saving..." : button.label}
            </Button>
          );
        })}
      </div>

      {statusMessage && (
        <p className={`${styles.statusMessage} ${styles[statusType]}`} role="status">
          {statusMessage}
        </p>
      )}
    </div>
  );
}
