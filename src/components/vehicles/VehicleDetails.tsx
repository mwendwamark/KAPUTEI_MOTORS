import { CheckIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { PublicVehicleDetail } from "@/lib/public/vehicles";
import {
  BODY_TYPES,
  CONDITIONS,
  DRIVE_TYPES,
  FUEL_TYPES,
  SERVICE_HISTORY,
  TRANSMISSIONS,
} from "@/lib/vehicles/options";
import styles from "./VehicleDetails.module.css";

const numberFormatter = new Intl.NumberFormat("en-KE");

type SpecRow = {
  label: string;
  value: string;
};

type SpecGroup = {
  title: string;
  rows: SpecRow[];
};

function optionLabel(
  options: readonly { value: string; label: string }[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

function formatDecimal(value: number): string {
  return new Intl.NumberFormat("en-KE", {
    maximumFractionDigits: 1,
  }).format(value);
}

function buildSpecGroups(vehicle: PublicVehicleDetail): SpecGroup[] {
  const groups: Array<{ title: string; rows: Array<SpecRow | null> }> = [
    {
      title: "General",
      rows: [
        vehicle.body_type
          ? {
              label: "Body type",
              value: optionLabel(BODY_TYPES, vehicle.body_type),
            }
          : null,
        vehicle.condition
          ? {
              label: "Condition",
              value: optionLabel(CONDITIONS, vehicle.condition),
            }
          : null,
        vehicle.colour ? { label: "Colour", value: vehicle.colour } : null,
        vehicle.mileage_km !== null
          ? {
              label: "Mileage",
              value: `${numberFormatter.format(vehicle.mileage_km)} km`,
            }
          : null,
        vehicle.owners !== null
          ? { label: "Previous owners", value: String(vehicle.owners) }
          : null,
        vehicle.service_history
          ? {
              label: "Service history",
              value: optionLabel(SERVICE_HISTORY, vehicle.service_history),
            }
          : null,
        vehicle.fuel_type
          ? {
              label: "Fuel",
              value: optionLabel(FUEL_TYPES, vehicle.fuel_type),
            }
          : null,
        vehicle.transmission
          ? {
              label: "Gearbox",
              value: optionLabel(TRANSMISSIONS, vehicle.transmission),
            }
          : null,
        vehicle.drive
          ? {
              label: "Drive",
              value: optionLabel(DRIVE_TYPES, vehicle.drive),
            }
          : null,
      ],
    },
    {
      title: "Engine",
      rows: [
        vehicle.engine_cc !== null
          ? {
              label: "Engine size",
              value: `${numberFormatter.format(vehicle.engine_cc)} cc`,
            }
          : null,
        vehicle.power_hp !== null
          ? {
              label: "Power",
              value: `${numberFormatter.format(vehicle.power_hp)} hp`,
            }
          : null,
        vehicle.fuel_economy_kmpl !== null
          ? {
              label: "Fuel economy",
              value: `${formatDecimal(vehicle.fuel_economy_kmpl)} km/l`,
            }
          : null,
        vehicle.battery_kwh !== null
          ? {
              label: "Battery",
              value: `${formatDecimal(vehicle.battery_kwh)} kWh`,
            }
          : null,
        vehicle.range_km !== null
          ? {
              label: "Range",
              value: `${numberFormatter.format(vehicle.range_km)} km`,
            }
          : null,
      ],
    },
    {
      title: "Wheels",
      rows: [
        vehicle.rim_size_inch !== null
          ? {
              label: "Rim size",
              value: `${formatDecimal(vehicle.rim_size_inch)} in`,
            }
          : null,
        vehicle.tyre_size
          ? { label: "Tyre size", value: vehicle.tyre_size }
          : null,
      ],
    },
    {
      title: "Seating",
      rows: [
        vehicle.seats !== null
          ? { label: "Seats", value: String(vehicle.seats) }
          : null,
        vehicle.doors !== null
          ? { label: "Doors", value: String(vehicle.doors) }
          : null,
      ],
    },
  ];

  return groups
    .map((group) => ({
      title: group.title,
      rows: group.rows.filter(
        (row): row is { label: string; value: string } => row !== null,
      ),
    }))
    .filter((group) => group.rows.length > 0);
}

function FeatureList({ features }: { features: string[] }) {
  return (
    <ul className={styles.featureList}>
      {features.map((feature) => (
        <li className={styles.featureItem} key={feature}>
          <HugeiconsIcon
            className={styles.featureIcon}
            icon={CheckIcon}
            size={16}
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  );
}

export default function VehicleDetails({
  vehicle,
}: {
  vehicle: PublicVehicleDetail;
}) {
  const description = vehicle.description?.trim();
  const features = vehicle.features.filter(
    (feature) => feature.trim().length > 0,
  );
  const visibleFeatures = features.slice(0, 8);
  const moreFeatures = features.slice(8);
  const specGroups = buildSpecGroups(vehicle);

  return (
    <div className={styles.stack}>
      {description ? (
        <section className={styles.panel} aria-labelledby="about-heading">
          <h2 className={styles.panelTitle} id="about-heading">
            About this car
          </h2>
          <p className={styles.description}>{description}</p>
        </section>
      ) : null}

      {features.length > 0 ? (
        <section className={styles.panel} aria-labelledby="features-heading">
          <h2 className={styles.panelTitle} id="features-heading">
            Features
          </h2>
          <FeatureList features={visibleFeatures} />

          {moreFeatures.length > 0 ? (
            <details className={styles.moreDetails}>
              <summary className={styles.moreSummary}>
                Show all {features.length} features
              </summary>
              <FeatureList features={moreFeatures} />
            </details>
          ) : null}
        </section>
      ) : null}

      {specGroups.length > 0 ? (
        <section
          className={styles.panel}
          aria-labelledby="specifications-heading"
        >
          <h2 className={styles.panelTitle} id="specifications-heading">
            Specifications
          </h2>

          <div className={styles.groups}>
            {specGroups.map((group) => (
              <div className={styles.group} key={group.title}>
                <h3 className={styles.groupTitle}>{group.title}</h3>
                <dl className={styles.specList}>
                  {group.rows.map((row) => (
                    <div className={styles.specRow} key={row.label}>
                      <dt className={styles.specLabel}>{row.label}</dt>
                      <dd className={styles.specValue}>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
