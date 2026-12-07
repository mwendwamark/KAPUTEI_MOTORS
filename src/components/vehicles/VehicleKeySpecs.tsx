import {
  Car01Icon,
  CarTransmissionIcon,
  DashboardSpeed01Icon,
  Door01Icon,
  EngineIcon,
  Fuel01Icon,
  SeatSelectorIcon,
  SteeringIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { PublicVehicleDetail } from "@/lib/public/vehicles";
import {
  BODY_TYPES,
  DRIVE_TYPES,
  FUEL_TYPES,
  TRANSMISSIONS,
} from "@/lib/vehicles/options";
import styles from "./VehicleKeySpecs.module.css";

const numberFormatter = new Intl.NumberFormat("en-KE");

type SpecItem = {
  label: string;
  value: string;
  icon: IconSvgElement;
};

function optionLabel(
  options: readonly { value: string; label: string }[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

function buildSpecs(vehicle: PublicVehicleDetail): SpecItem[] {
  const specs: Array<SpecItem | null> = [
    vehicle.mileage_km !== null
      ? {
          label: "Mileage",
          value: `${numberFormatter.format(vehicle.mileage_km)} km`,
          icon: DashboardSpeed01Icon,
        }
      : null,
    vehicle.transmission
      ? {
          label: "Gearbox",
          value: optionLabel(TRANSMISSIONS, vehicle.transmission),
          icon: CarTransmissionIcon,
        }
      : null,
    vehicle.fuel_type
      ? {
          label: "Fuel",
          value: optionLabel(FUEL_TYPES, vehicle.fuel_type),
          icon: Fuel01Icon,
        }
      : null,
    vehicle.body_type
      ? {
          label: "Body",
          value: optionLabel(BODY_TYPES, vehicle.body_type),
          icon: Car01Icon,
        }
      : null,
    vehicle.drive
      ? {
          label: "Drive",
          value: optionLabel(DRIVE_TYPES, vehicle.drive),
          icon: SteeringIcon,
        }
      : null,
    vehicle.engine_cc !== null
      ? {
          label: "Engine",
          value: `${numberFormatter.format(vehicle.engine_cc)} cc`,
          icon: EngineIcon,
        }
      : null,
    vehicle.seats !== null
      ? {
          label: "Seats",
          value: String(vehicle.seats),
          icon: SeatSelectorIcon,
        }
      : null,
    vehicle.doors !== null
      ? {
          label: "Doors",
          value: String(vehicle.doors),
          icon: Door01Icon,
        }
      : null,
  ];

  return specs
    .filter((spec): spec is SpecItem => spec !== null)
    .slice(0, 8);
}

export default function VehicleKeySpecs({
  vehicle,
}: {
  vehicle: PublicVehicleDetail;
}) {
  const specs = buildSpecs(vehicle);

  if (specs.length === 0) {
    return null;
  }

  return (
    <section className={styles.keySpecs} aria-labelledby="key-specs-heading">
      <h2 className={styles.srOnly} id="key-specs-heading">
        Key specifications
      </h2>
      <ul className={styles.list}>
        {specs.map((spec) => (
          <li className={styles.item} key={spec.label}>
            <HugeiconsIcon
              className={styles.icon}
              icon={spec.icon}
              size={24}
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span className={styles.text}>
              <span className={styles.label}>{spec.label}</span>
              <span className={styles.value}>{spec.value}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
