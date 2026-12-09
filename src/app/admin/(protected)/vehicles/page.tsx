import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PlusSignIcon, Edit01Icon } from "@hugeicons/core-free-icons";
import Button from "@/components/Button/Button";
import DeleteVehicleDialog from "@/components/admin/DeleteVehicleDialog";
import EmptyState from "@/components/admin/EmptyState";
import PageHeader from "@/components/admin/PageHeader";
import Panel from "@/components/admin/Panel";
import StatusPill from "@/components/admin/StatusPill";
import VehicleStatusFilter from "@/components/admin/VehicleStatusFilter";
import {
  formatVehicleMeta,
  formatVehiclePrice,
  formatVehicleTitle,
  getVehicles,
  isVehicleStatus,
  vehicleImageUrl,
} from "@/lib/admin/vehicles";
import styles from "./vehicles.module.css";

export const metadata: Metadata = {
  title: "Vehicles | Admin | Kaputei Motors",
};

type VehiclesPageProps = {
  searchParams: Promise<{
    status?: string | string[];
  }>;
};

export default async function VehiclesPage({
  searchParams,
}: VehiclesPageProps) {
  const params = await searchParams;
  const rawStatus = Array.isArray(params.status)
    ? params.status[0]
    : params.status;
  const status = isVehicleStatus(rawStatus) ? rawStatus : undefined;
  const vehicles = await getVehicles(status);
  const hasFilter = status !== undefined;

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Admin"
        title="Vehicles"
        action={
          <Button
            href="/admin/vehicles/new"
            variant="solid"
            tone="black"
            icon={PlusSignIcon}
            iconPosition="before"
          >
            Add vehicle
          </Button>
        }
      />

      <VehicleStatusFilter active={status} />

      {vehicles.length === 0 ? (
        <Panel>
          <EmptyState
            title={hasFilter ? "No vehicles in this view" : "No vehicles yet"}
            text={
              hasFilter
                ? "Try another status, or add a vehicle to the showroom."
                : "Add the first vehicle to start building the showroom ledger."
            }
            action={
              <Button
                href="/admin/vehicles/new"
                variant="solid"
                tone="black"
                icon={PlusSignIcon}
                iconPosition="before"
              >
                Add vehicle
              </Button>
            }
          />
        </Panel>
      ) : (
        <ul className={styles.list}>
          {vehicles.map((vehicle) => {
            const title = formatVehicleTitle(vehicle);
            const fullTitle = vehicle.variant
              ? `${title} ${vehicle.variant}`
              : title;
            const cover = vehicle.coverImage;

            return (
              <li key={vehicle.id} className={styles.row}>
                <div className={styles.thumb}>
                  {cover ? (
                    <Image
                      className={styles.image}
                      src={vehicleImageUrl(cover.storage_path)}
                      alt={cover.alt || `${title} cover photo`}
                      width={96}
                      height={72}
                      sizes="96px"
                      quality={70}
                    />
                  ) : (
                    <span className={styles.placeholder}>No photo</span>
                  )}
                </div>

                <div className={styles.info}>
                  <Link
                    href={`/admin/vehicles/${vehicle.id}/edit`}
                    className={styles.titleLink}
                    aria-label={`Edit ${fullTitle}`}
                  >
                    <h2 className={styles.title}>{title}</h2>
                  </Link>
                  {vehicle.variant ? (
                    <p className={styles.variant}>{vehicle.variant}</p>
                  ) : null}
                  <p className={styles.meta}>{formatVehicleMeta(vehicle)}</p>
                </div>

                <div className={styles.price}>
                  {formatVehiclePrice(vehicle.price_kes)}
                </div>

                <div className={styles.status}>
                  <StatusPill status={vehicle.status} />
                </div>

                <div className={styles.actions}>
                  <Button
                    href={`/admin/vehicles/${vehicle.id}/edit`}
                    variant="outline"
                    tone="black"
                    icon={Edit01Icon}
                    iconPosition="before"
                    className={styles.editButton}
                    aria-label={`Edit ${fullTitle}`}
                  >
                    Edit
                  </Button>
                  <DeleteVehicleDialog id={vehicle.id} title={fullTitle} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
