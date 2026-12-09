"use client";

import { useActionState, useId, useRef } from "react";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Button from "@/components/Button/Button";
import { deleteVehicle } from "@/lib/admin/actions";
import type { DeleteVehicleState } from "@/lib/admin/types";
import Panel from "@/components/admin/Panel";
import styles from "./EditVehicleDangerZone.module.css";

const INITIAL_STATE: DeleteVehicleState = { ok: false, error: null };

type EditVehicleDangerZoneProps = {
  vehicleId: string;
  vehicleTitle: string;
};

export default function EditVehicleDangerZone({
  vehicleId,
  vehicleTitle,
}: EditVehicleDangerZoneProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [state, formAction, isPending] = useActionState(
    deleteVehicle,
    INITIAL_STATE,
  );

  const openDialog = () => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    dialog.querySelector<HTMLButtonElement>("button")?.focus();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
  };

  const handleClose = () => {
    triggerRef.current?.focus();
  };

  return (
    <Panel title="Danger zone" className={styles.panel}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-label={`Delete ${vehicleTitle}`}
        onClick={openDialog}
        disabled={isPending}
      >
        <HugeiconsIcon
          icon={Delete02Icon}
          size={18}
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <span>Delete vehicle</span>
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClose={handleClose}
      >
        <form action={formAction} className={styles.form}>
          <input type="hidden" name="id" value={vehicleId} />

          <h2 className={styles.title} id={titleId}>
            Delete {vehicleTitle}?
          </h2>
          <p className={styles.text} id={descriptionId}>
            This removes the listing and its photos permanently.
          </p>

          {state.error ? (
            <p className={styles.error} role="alert">
              {state.error}
            </p>
          ) : null}

          <div className={styles.actions}>
            <Button
              type="button"
              variant="outline"
              tone="black"
              onClick={closeDialog}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="solid"
              tone="danger"
              disabled={isPending}
            >
              {isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </form>
      </dialog>
    </Panel>
  );
}