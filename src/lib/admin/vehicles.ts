import { getEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { VEHICLE_STATUSES } from "@/lib/admin/types";
import { FUEL_TYPES, TRANSMISSIONS } from "@/lib/vehicles/options";
import type {
  VehicleCounts,
  VehicleImage,
  VehicleListItem,
  VehicleStatus,
} from "@/lib/admin/types";

const DATA_ERROR = "Unable to load admin data.";

type VehicleImageRow = VehicleImage & {
  vehicle_id: string;
};

export function isVehicleStatus(value: unknown): value is VehicleStatus {
  return (
    typeof value === "string" &&
    (VEHICLE_STATUSES as readonly string[]).includes(value)
  );
}

export async function getVehicleCounts(): Promise<VehicleCounts> {
  const supabase = await createClient();

  const results = await Promise.all(
    VEHICLE_STATUSES.map(async (status) => {
      const { count, error } = await supabase
        .from("vehicles")
        .select("id", { count: "exact", head: true })
        .eq("status", status);

      if (error) {
        throw new Error(DATA_ERROR);
      }

      return [status, count ?? 0] as const;
    }),
  );

  return Object.fromEntries(results) as VehicleCounts;
}

export async function getVehicles(
  status?: VehicleStatus,
): Promise<VehicleListItem[]> {
  const supabase = await createClient();

  let query = supabase
    .from("vehicles")
    .select(
      "id, make, model, year, variant, mileage_km, transmission, fuel_type, price_kes, status, created_at",
    )
    .order("created_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data: vehicles, error: vehiclesError } =
    await query.returns<Omit<VehicleListItem, "coverImage">[]>();

  if (vehiclesError) {
    throw new Error(DATA_ERROR);
  }

  const rows = vehicles ?? [];
  const ids = rows.map((vehicle) => vehicle.id);
  const imagesByVehicle = new Map<string, VehicleImageRow[]>();

  if (ids.length > 0) {
    const { data: images, error: imagesError } = await supabase
      .from("vehicle_images")
      .select("vehicle_id, storage_path, alt, position, is_cover")
      .in("vehicle_id", ids)
      .returns<VehicleImageRow[]>();

    if (imagesError) {
      throw new Error(DATA_ERROR);
    }

    for (const image of images ?? []) {
      const existing = imagesByVehicle.get(image.vehicle_id) ?? [];
      existing.push(image);
      imagesByVehicle.set(image.vehicle_id, existing);
    }
  }

  return rows.map((vehicle) => {
    const images = imagesByVehicle.get(vehicle.id) ?? [];
    const sorted = [...images].sort((a, b) => {
      if (a.is_cover !== b.is_cover) {
        return a.is_cover ? -1 : 1;
      }

      return a.position - b.position;
    });

    return {
      ...vehicle,
      coverImage: sorted[0] ?? null,
    };
  });
}

export function formatVehicleTitle(vehicle: {
  year: number;
  make: string;
  model: string;
}): string {
  return `${vehicle.year} ${vehicle.make} ${vehicle.model}`.trim();
}

export function formatVehiclePrice(price: number): string {
  return `KES ${new Intl.NumberFormat("en-KE", {
    maximumFractionDigits: 0,
  }).format(price)}`;
}

export function formatMileage(mileage: number): string {
  return `${new Intl.NumberFormat("en-KE").format(mileage)} km`;
}

function optionLabel(
  options: readonly { value: string; label: string }[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

export function formatVehicleMeta(vehicle: {
  mileage_km: number;
  transmission: string;
  fuel_type: string;
}): string {
  return [
    formatMileage(vehicle.mileage_km),
    optionLabel(TRANSMISSIONS, vehicle.transmission),
    optionLabel(FUEL_TYPES, vehicle.fuel_type),
  ]
    .filter(Boolean)
    .join(" · ");
}

export function vehicleImageUrl(storagePath: string): string {
  const { NEXT_PUBLIC_SUPABASE_URL } = getEnv();
  const encodedPath = storagePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/vehicle-images/${encodedPath}`;
}
