import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type {
  PublicVehicleDetail,
  SiteSettings,
} from "@/lib/public/vehicles";
import { estimateRunningCost } from "@/lib/vehicles/cost";
import styles from "./VehicleCostPanel.module.css";

const numberFormatter = new Intl.NumberFormat("en-KE", {
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat("en-KE", {
  maximumFractionDigits: 1,
});

function formatKes(value: number): string {
  return `KES ${numberFormatter.format(value)}`;
}

export default function VehicleCostPanel({
  vehicle,
  settings,
}: {
  vehicle: PublicVehicleDetail;
  settings: SiteSettings | null;
}) {
  const estimate = estimateRunningCost({
    fuelType: vehicle.fuel_type,
    fuelEconomyKmpl: vehicle.fuel_economy_kmpl,
    priceKes: vehicle.price_kes,
    assumedKmPerYear: settings?.assumedKmPerYear ?? null,
    fuelPricePetrolKes: settings?.fuelPricePetrolKes ?? null,
    fuelPriceDieselKes: settings?.fuelPriceDieselKes ?? null,
    insuranceRatePct: settings?.insuranceRatePct ?? null,
  });

  if (!estimate) {
    return null;
  }

  const assumptions: string[] = [];

  if (estimate.fuelPerYear !== null && estimate.fuelPricePerLitre !== null) {
    assumptions.push(
      `Fuel: ${numberFormatter.format(estimate.kmPerYear)} km a year at ${formatKes(
        estimate.fuelPricePerLitre,
      )} per litre.`,
    );
  } else if (vehicle.fuel_type !== null) {
    assumptions.push(
      "Fuel is not included because a fuel price or economy figure is missing.",
    );
  }

  if (
    estimate.insurancePerYear !== null &&
    estimate.insuranceRatePct !== null
  ) {
    assumptions.push(
      `Insurance: ${decimalFormatter.format(
        estimate.insuranceRatePct,
      )}% of the asking price.`,
    );
  }

  return (
    <aside className={styles.panel} aria-labelledby="running-costs-heading">
      <h2 className={styles.title} id="running-costs-heading">
        Running costs
      </h2>

      <details className={styles.details}>
        <summary className={styles.summary}>
          <span>Estimate annual costs</span>
          <HugeiconsIcon
            className={styles.summaryIcon}
            icon={ArrowDown01Icon}
            size={18}
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </summary>

        <div className={styles.content}>
          <p className={styles.total}>
            <span className={styles.totalLabel}>Estimated total</span>
            <span className={styles.totalValue}>
              {formatKes(estimate.totalPerYear)}
              <span className={styles.perYear}> / year</span>
            </span>
          </p>

          <dl className={styles.rows}>
            {estimate.fuelPerYear !== null ? (
              <div className={styles.row}>
                <dt>Fuel</dt>
                <dd>{formatKes(estimate.fuelPerYear)}</dd>
              </div>
            ) : null}
            {estimate.insurancePerYear !== null ? (
              <div className={styles.row}>
                <dt>Insurance</dt>
                <dd>{formatKes(estimate.insurancePerYear)}</dd>
              </div>
            ) : null}
          </dl>

          {assumptions.length > 0 ? (
            <ul className={styles.assumptions}>
              {assumptions.map((assumption) => (
                <li key={assumption}>{assumption}</li>
              ))}
            </ul>
          ) : null}

          <p className={styles.disclaimer}>
            This is an estimate only. Actual costs depend on driving style,
            fuel prices, insurance terms and maintenance.
          </p>
        </div>
      </details>
    </aside>
  );
}
