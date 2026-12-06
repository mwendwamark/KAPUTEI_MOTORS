import type { Metadata } from "next";
import AddVehicleForm from "@/components/admin/vehicles/AddVehicleForm";
import PageHeader from "@/components/admin/PageHeader";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Add vehicle | Admin | Kaputei Motors",
};

export default function NewVehiclePage() {
  return (
    <div className={styles.page} data-add-vehicle>
      <PageHeader eyebrow="Vehicles" title="Add vehicle" />
      <AddVehicleForm />
    </div>
  );
}
