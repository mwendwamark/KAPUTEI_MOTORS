export type VehicleFormInput = {
  make: string;
  model: string;
  variant?: string;
  year: string;
  body_type?: string;
  condition?: string;
  colour?: string;
  price_kes: string;
  mileage_km?: string;
  transmission?: string;
  fuel_type?: string;
  engine_cc?: string;
  power_hp?: string;
  drive?: string;
  seats?: string;
  doors?: string;
  fuel_economy_kmpl?: string;
  battery_kwh?: string;
  range_km?: string;
  rim_size_inch?: string;
  tyre_size?: string;
  owners?: string;
  service_history?: string;
  features: string[];
  description?: string;
};

export type VehicleFieldErrors = Record<string, string>;

export type CreateVehicleResult =
  | { ok: true; id: string; slug: string }
  | { ok: false; fieldErrors: VehicleFieldErrors; formError: string | null };

export type CreatedVehicle = {
  id: string;
  slug: string;
};

export type UploadVehicleImageResult =
  | {
      ok: true;
      image: {
        id: string;
        storage_path: string;
        alt: string;
        position: number;
        is_cover: boolean;
      };
    }
  | { ok: false; error: string };

export type FinalizeVehicleResult =
  | { ok: true }
  | { ok: false; error: string };

export type UpdateVehicleResult =
  | { ok: true }
  | { ok: false; fieldErrors: VehicleFieldErrors; formError: string | null };

export type SetVehicleStatusResult =
  | { ok: true }
  | { ok: false; error: string };

export type DeleteVehicleImageResult =
  | { ok: true; vehicleStatusChanged?: boolean }
  | { ok: false; error: string };

export type SetCoverImageResult =
  | { ok: true }
  | { ok: false; error: string };

export type ReorderImagesResult =
  | { ok: true }
  | { ok: false; error: string };

export type VehicleImageRow = {
  id: string;
  vehicle_id: string;
  storage_path: string;
  alt: string | null;
  position: number;
  is_cover: boolean;
};

export type VehicleWithImages = {
  id: string;
  make: string;
  model: string;
  year: number;
  variant: string | null;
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
  features: string[];
  description: string | null;
  status: string;
  slug: string;
  created_at: string;
  updated_at: string;
  images: VehicleImageRow[];
};

export type PhotoItem = {
  id: string;
  previewUrl: string;
  fileName: string;
  blob: Blob;
  status: "queued" | "uploading" | "done" | "failed";
  error: string | null;
};
