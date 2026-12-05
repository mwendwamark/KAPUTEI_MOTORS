import type { Metadata } from "next";
import EmptyState from "@/components/admin/EmptyState";
import PageHeader from "@/components/admin/PageHeader";
import Panel from "@/components/admin/Panel";

export const metadata: Metadata = {
  title: "Settings | Admin | Kaputei Motors",
};

export default function SettingsPage() {
  return (
    <>
      <PageHeader eyebrow="Admin" title="Settings" />
      <Panel>
        <EmptyState
          title="Coming soon"
          text="Showroom and account settings will live here."
        />
      </Panel>
    </>
  );
}
