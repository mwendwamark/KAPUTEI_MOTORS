import { PlusSignIcon } from "@hugeicons/core-free-icons";
import Button from "@/components/Button/Button";
import EmptyState from "@/components/admin/EmptyState";
import PageHeader from "@/components/admin/PageHeader";
import Panel from "@/components/admin/Panel";
import StatTile from "@/components/admin/StatTile";
import { getVehicleCounts } from "@/lib/admin/vehicles";
import styles from "./dashboard.module.css";

export default async function AdminDashboardPage() {
  const counts = await getVehicleCounts();
  const draftLine =
    counts.draft === 0
      ? "No drafts waiting."
      : counts.draft === 1
        ? "1 draft listing is waiting to be finished."
        : `${counts.draft} draft listings are waiting to be finished.`;

  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Dashboard"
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

      <section className={styles.stats} aria-label="Vehicle counts">
        <StatTile
          label="Available"
          value={counts.available}
          note="Ready to sell"
        />
        <StatTile
          label="Reserved"
          value={counts.reserved}
          note="Held for a buyer"
        />
        <StatTile label="Sold" value={counts.sold} note="Completed sales" />
        <StatTile label="Drafts" value={counts.draft} note="Not yet published" />
      </section>

      <div className={styles.panels}>
        <Panel title="Needs attention">
          <p className={styles.attention}>{draftLine}</p>
          <div className={styles.divider} />
          <EmptyState
            title="No enquiries yet"
            text="Enquiries will appear here as soon as someone contacts you from the showroom."
          />
        </Panel>

        <Panel title="Last 30 days">
          <EmptyState
            title="Analytics appear once visitors browse"
            text="Visitor and enquiry trends will appear here after the showroom gets traffic."
          />
        </Panel>

        <Panel title="Top cars">
          <EmptyState
            title="No views yet"
            text="Your most-viewed vehicles will appear here once visitors start browsing."
          />
        </Panel>

        <Panel title="What people search for">
          <EmptyState
            title="Search terms will appear here"
            text="The words visitors use to find a vehicle will collect here over time."
          />
        </Panel>

        <Panel title="Where visitors come from">
          <EmptyState
            title="Locations will appear here"
            text="A calm view of where your showroom visitors are browsing from."
          />
        </Panel>
      </div>
    </>
  );
}
