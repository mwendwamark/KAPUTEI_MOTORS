"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Button from "@/components/Button/Button";
import { deleteVehicle } from "@/lib/admin/actions";
import type { DeleteVehicleState } from "@/lib/admin/types";
import styles from "./DeleteVehicleDialog.module.css";

const INITIAL_STATE: DeleteVehicleState = { ok: false, error: null };

type DeleteVehicleDialogProps = {
  id: string;
  title: string;
};

export default function DeleteVehicleDialog({
  id,
  title,
}: DeleteVehicleDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [state, formAction, isPending] = useActionState(
    deleteVehicle,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state.ok) {
      dialogRef.current?.close();
    }
  }, [state.ok]);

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
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-label={`Delete ${title}`}
        onClick={openDialog}
        disabled={isPending}
      >
        <HugeiconsIcon
          icon={Delete02Icon}
          size={18}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClose={handleClose}
      >
        <form action={formAction} className={styles.form}>
          <input type="hidden" name="id" value={id} />

          <h2 className={styles.title} id={titleId}>
            Delete {title}?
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
    </>
  );
}
