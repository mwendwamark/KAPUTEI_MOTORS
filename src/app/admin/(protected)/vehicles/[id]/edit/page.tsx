import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getVehicleForEdit } from "@/lib/vehicles/actions";
import { vehicleToFormValues } from "@/lib/vehicles/form-values";
import VehicleForm from "@/components/admin/vehicles/VehicleForm";
import EditVehiclePhotos from "@/components/admin/vehicles/EditVehiclePhotos";
import EditVehicleStatus from "@/components/admin/vehicles/EditVehicleStatus";
import EditVehicleDangerZone from "@/components/admin/vehicles/EditVehicleDangerZone";
import PageHeader from "@/components/admin/PageHeader";
import Panel from "@/components/admin/Panel";
import type { VehicleStatus } from "@/lib/admin/types";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Edit vehicle | Admin | Kaputei Motors",
};

interface EditVehiclePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditVehiclePage({ params }: EditVehiclePageProps) {
  const { id } = await params;

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    notFound();
  }

  const vehicle = await getVehicleForEdit(id);

  if (!vehicle) {
    notFound();
  }

  const title = `${vehicle.year} ${vehicle.make} ${vehicle.model}`
    .trim()
    .replace(/\s+/g, " ");
  const fullTitle = vehicle.variant ? `${title} ${vehicle.variant}` : title;

  const initialValues = vehicleToFormValues(vehicle);

  return (
    <div className={styles.page} data-edit-vehicle>
      <PageHeader
        eyebrow="Vehicles"
        title="Edit vehicle"
        action={
          vehicle.status !== "draft" && vehicle.slug ? (
            <a
              href={`/cars/${vehicle.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.viewOnSite}
            >
              View on site
            </a>
          ) : null
        }
      />
      <div className={styles.header}>
        <h1 className={styles.vehicleTitle}>{fullTitle}</h1>
        <p className={styles.vehicleSlug}>Slug: {vehicle.slug}</p>
      </div>

      <Panel title="Status">
        <EditVehicleStatus
          vehicle={{ ...vehicle, status: vehicle.status as VehicleStatus }}
        />
        <p className={styles.statusHelper}>
          <strong>Draft:</strong> Hidden from the public site.{" "}
          <strong>Available:</strong> Listed for sale.{" "}
          <strong>Reserved:</strong> Listed with a Reserved tag.{" "}
          <strong>Sold:</strong> Not listed, but the page stays visible.
        </p>
      </Panel>

      <VehicleForm
        key={vehicle.updated_at}
        mode="edit"
        initialValues={initialValues}
        initialFeatures={vehicle.features}
        initialDescription={vehicle.description ?? ""}
        vehicleId={vehicle.id}
      />

      <EditVehiclePhotos
        vehicleId={vehicle.id}
        initialPhotos={vehicle.images}
      />

      <EditVehicleDangerZone vehicleId={vehicle.id} vehicleTitle={fullTitle} />
    </div>
  );
}