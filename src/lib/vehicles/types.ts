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
