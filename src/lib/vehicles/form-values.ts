import type { VehicleFormInput } from "./types";

type VehicleFormValuesSource = {
  make: string;
  model: string;
  variant: string | null;
  year: number;
  body_type: string | null;
  condition: string | null;
  colour: string | null;
  price_kes: number;
  mileage_km: number | null;
  transmission: string | null;
  fuel_type: string | null;
  engine_cc: number | null;
  power_hp: number | null;
  drive: string | null;
  seats: number | null;
  doors: number | null;
  fuel_economy_kmpl: number | null;
  battery_kwh: number | null;
  range_km: number | null;
  rim_size_inch: number | null;
  tyre_size: string | null;
  owners: number | null;
  service_history: string | null;
};

function text(value: string | null | undefined): string {
  return value ?? "";
}

function numberText(value: number | null | undefined): string {
  return value === null || value === undefined ? "" : String(value);
}

/**
 * Converts a saved vehicle row into the string values the edit form expects.
 * Nulls become empty strings so the controls render blank instead of "null".
 */
export function vehicleToFormValues(
  vehicle: VehicleFormValuesSource,
): Omit<VehicleFormInput, "features" | "description"> {
  return {
    make: vehicle.make,
    model: vehicle.model,
    variant: text(vehicle.variant),
    year: String(vehicle.year),
    body_type: text(vehicle.body_type),
    condition: text(vehicle.condition),
    colour: text(vehicle.colour),
    price_kes: String(vehicle.price_kes),
    mileage_km: numberText(vehicle.mileage_km),
    transmission: text(vehicle.transmission),
    fuel_type: text(vehicle.fuel_type),
    engine_cc: numberText(vehicle.engine_cc),
    power_hp: numberText(vehicle.power_hp),
    drive: text(vehicle.drive),
    seats: numberText(vehicle.seats),
    doors: numberText(vehicle.doors),
    fuel_economy_kmpl: numberText(vehicle.fuel_economy_kmpl),
    battery_kwh: numberText(vehicle.battery_kwh),
    range_km: numberText(vehicle.range_km),
    rim_size_inch: numberText(vehicle.rim_size_inch),
    tyre_size: text(vehicle.tyre_size),
    owners: numberText(vehicle.owners),
    service_history: text(vehicle.service_history),
  };
}
