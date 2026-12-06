import type { Metadata } from "next";
import AddVehicleForm from "@/components/admin/vehicles/AddVehicleForm";
import AdminShell from "@/components/admin/AdminShell";
import PageHeader from "@/components/admin/PageHeader";
import styles from "@/app/admin/(protected)/vehicles/new/page.module.css";
import PreviewMeasurements from "./measure";

export const metadata: Metadata = {
  title: "Add vehicle preview",
  robots: { index: false, follow: false },
};

export default function AddVehiclePreviewPage() {
  return (
    <AdminShell email="preview@example.com" hideBottomTabs>
      <div className={styles.page} data-add-vehicle>
        <PageHeader eyebrow="Vehicles" title="Add vehicle" />
        <AddVehicleForm />
        <PreviewMeasurements />
      </div>
    </AdminShell>
  );
}
