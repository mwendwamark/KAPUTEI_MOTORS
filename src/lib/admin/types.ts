export const VEHICLE_STATUSES = [
  "draft",
  "available",
  "reserved",
  "sold",
] as const;

export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];

export type VehicleImage = {
  storage_path: string;
  alt: string | null;
  position: number;
  is_cover: boolean;
};

export type VehicleListItem = {
  id: string;
  make: string;
  model: string;
  year: number;
  variant: string | null;
  mileage_km: number;
  transmission: string;
  fuel_type: string;
  price_kes: number;
  status: VehicleStatus;
  created_at: string;
  coverImage: VehicleImage | null;
};

export type VehicleCounts = Record<VehicleStatus, number>;

export type DeleteVehicleState = {
  ok: boolean;
  error: string | null;
};
