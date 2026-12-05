import type { Metadata } from "next";
import EmptyState from "@/components/admin/EmptyState";
import PageHeader from "@/components/admin/PageHeader";
import Panel from "@/components/admin/Panel";

export const metadata: Metadata = {
  title: "Enquiries | Admin | Kaputei Motors",
};

export default function EnquiriesPage() {
  return (
    <>
      <PageHeader eyebrow="Admin" title="Enquiries" />
      <Panel>
        <EmptyState
          title="Coming soon"
          text="Enquiries from the showroom will be collected here."
        />
      </Panel>
    </>
  );
}
