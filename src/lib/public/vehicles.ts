import "server-only";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { vehicleImageUrl } from "@/lib/admin/vehicles";
import {
  CARS_PAGE_SIZE,
  keywordTokens,
  type CarsQuery,
} from "@/lib/cars/query";

export type PublicVehicle = {
  slug: string;
  year: number;
  make: string;
  model: string;
  variant: string | null;
  price_kes: number;
  previous_price_kes: number | null;
  mileage_km: number | null;
  transmission: string | null;
  fuel_type: string | null;
  body_type: string | null;
  status: "available" | "reserved";
  coverImage: {
    url: string;
    alt: string | null;
  } | null;
};

export type PublicVehicleImage = {
  url: string;
  alt: string | null;
  position: number;
  is_cover: boolean;
};

export type PublicVehicleDetail = {
  id: string;
  slug: string;
  year: number;
  make: string;
  model: string;
  variant: string | null;
  price_kes: number;
  previous_price_kes: number | null;
  mileage_km: number | null;
  transmission: string | null;
  fuel_type: string | null;
  body_type: string | null;
  condition: string | null;
  colour: string | null;
  seats: number | null;
  doors: number | null;
  engine_cc: number | null;
  power_hp: number | null;
  drive: string | null;
  fuel_economy_kmpl: number | null;
  battery_kwh: number | null;
  range_km: number | null;
  rim_size_inch: number | null;
  tyre_size: string | null;
  owners: number | null;
  service_history: string | null;
  features: string[];
  description: string | null;
  published_at: string | null;
  updated_at: string;
  status: "available" | "reserved" | "sold";
  coverImage: {
    url: string;
    alt: string | null;
  } | null;
  images: PublicVehicleImage[];
};

export type SiteSettings = {
  phone: string | null;
  whatsapp: string | null;
  hours: string | null;
  fuelPricePetrolKes: number | null;
  fuelPriceDieselKes: number | null;
  assumedKmPerYear: number | null;
  insuranceRatePct: number | null;
};

export type PublishedVehicleSlug = {
  slug: string;
  updatedAt: string;
};

export type BodyTypeInStock = {
  value: string;
  count: number;
};

export type InventoryFacets = {
  makes: string[];
  oldestYear: number;
  totalInStock: number;
};

export type CarsPageResult = {
  vehicles: PublicVehicle[];
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
};

type VehicleRow = {
  id: string;
  slug: string;
  year: number;
  make: string;
  model: string;
  variant: string | null;
  price_kes: number;
  previous_price_kes: number | null;
  mileage_km: number | null;
  transmission: string | null;
  fuel_type: string | null;
  body_type: string | null;
  status: string;
};

type VehicleDetailRow = VehicleRow & {
  condition: string | null;
  colour: string | null;
  seats: number | null;
  doors: number | null;
  engine_cc: number | null;
  power_hp: number | null;
  drive: string | null;
  fuel_economy_kmpl: number | null;
  battery_kwh: number | null;
  range_km: number | null;
  rim_size_inch: number | null;
  tyre_size: string | null;
  owners: number | null;
  service_history: string | null;
  features: string[] | null;
  description: string | null;
  published_at: string | null;
  updated_at: string;
};

type SimilarVehicleRow = VehicleRow & {
  published_at: string | null;
};

type ImageRow = {
  vehicle_id: string;
  storage_path: string;
  alt: string | null;
  position: number;
  is_cover: boolean;
};

type QueryError = {
  code?: string;
  message?: string;
};

const VEHICLE_COLUMNS =
  "id, slug, year, make, model, variant, price_kes, previous_price_kes, mileage_km, transmission, fuel_type, body_type, status";

const VEHICLE_DETAIL_COLUMNS =
  "id, slug, year, make, model, variant, price_kes, previous_price_kes, mileage_km, transmission, fuel_type, body_type, condition, colour, seats, doors, engine_cc, power_hp, drive, fuel_economy_kmpl, battery_kwh, range_km, rim_size_inch, tyre_size, owners, service_history, features, description, published_at, updated_at, status";

const PUBLISHED_STATUSES = ["available", "reserved", "sold"] as const;
const IN_STOCK_STATUSES = ["available", "reserved"] as const;

function logQueryError(context: string, error: QueryError) {
  console.error(`[public/vehicles] ${context} failed`, {
    code: error.code,
    message: error.message,
  });
}

type PublicClient = ReturnType<typeof createPublicClient>;

async function attachCoverImages(
  supabase: PublicClient,
  rows: VehicleRow[],
  context: string,
): Promise<PublicVehicle[]> {
  if (rows.length === 0) {
    return [];
  }

  const ids = rows.map((vehicle) => vehicle.id);

  const { data: images, error: imagesError } = await supabase
    .from("vehicle_images")
    .select("vehicle_id, storage_path, alt, position, is_cover")
    .in("vehicle_id", ids)
    .returns<ImageRow[]>();

  if (imagesError) {
    logQueryError(`${context} images`, imagesError);
    return [];
  }

  const imagesByVehicle = new Map<string, ImageRow[]>();

  for (const image of images ?? []) {
    const current = imagesByVehicle.get(image.vehicle_id) ?? [];
    current.push(image);
    imagesByVehicle.set(image.vehicle_id, current);
  }

  return rows.map((vehicle) => {
    const cover = [...(imagesByVehicle.get(vehicle.id) ?? [])].sort((a, b) => {
      if (a.is_cover !== b.is_cover) {
        return a.is_cover ? -1 : 1;
      }

      return a.position - b.position;
    })[0];

    return {
      slug: vehicle.slug,
      year: vehicle.year,
      make: vehicle.make,
      model: vehicle.model,
      variant: vehicle.variant,
      price_kes: vehicle.price_kes,
      previous_price_kes: vehicle.previous_price_kes,
      mileage_km: vehicle.mileage_km,
      transmission: vehicle.transmission,
      fuel_type: vehicle.fuel_type,
      body_type: vehicle.body_type,
      status: vehicle.status === "reserved" ? "reserved" : "available",
      coverImage: cover
        ? {
            url: vehicleImageUrl(cover.storage_path),
            alt: cover.alt,
          }
        : null,
    };
  });
}

export async function getLatestVehicles(
  limit = 12,
): Promise<PublicVehicle[]> {
  const safeLimit = Number.isFinite(limit)
    ? Math.max(0, Math.min(Math.trunc(limit), 48))
    : 12;

  if (safeLimit === 0) {
    return [];
  }

  const supabase = createPublicClient();

  const { data: vehicles, error: vehiclesError } = await supabase
    .from("vehicles")
    .select(VEHICLE_COLUMNS)
    .in("status", ["available", "reserved"])
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(safeLimit)
    .returns<VehicleRow[]>();

  if (vehiclesError) {
    logQueryError("getLatestVehicles vehicles", vehiclesError);
    return [];
  }

  return attachCoverImages(supabase, vehicles ?? [], "getLatestVehicles");
}

export async function getBodyTypesInStock(): Promise<BodyTypeInStock[]> {
  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("vehicles")
    .select("body_type")
    .eq("status", "available")
    .returns<Array<{ body_type: string | null }>>();

  if (error) {
    logQueryError("getBodyTypesInStock", error);
    return [];
  }

  const counts = new Map<string, number>();

  for (const row of data ?? []) {
    const bodyType = row.body_type?.trim();

    if (!bodyType) {
      continue;
    }

    counts.set(bodyType, (counts.get(bodyType) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

export async function getVehicleBySlug(
  slug: string,
): Promise<PublicVehicleDetail | null> {
  if (!slug || slug.length > 200) {
    return null;
  }

  const supabase = createPublicClient();

  const { data: vehicle, error: vehicleError } = await supabase
    .from("vehicles")
    .select(VEHICLE_DETAIL_COLUMNS)
    .eq("slug", slug)
    .in("status", PUBLISHED_STATUSES)
    .maybeSingle<VehicleDetailRow>();

  if (vehicleError) {
    logQueryError("getVehicleBySlug vehicle", vehicleError);
    return null;
  }

  if (!vehicle) {
    return null;
  }

  const { data: imageRows, error: imagesError } = await supabase
    .from("vehicle_images")
    .select("storage_path, alt, position, is_cover")
    .eq("vehicle_id", vehicle.id)
    .order("is_cover", { ascending: false })
    .order("position", { ascending: true })
    .returns<Array<Omit<ImageRow, "vehicle_id">>>();

  if (imagesError) {
    logQueryError("getVehicleBySlug images", imagesError);
  }

  const images = (imageRows ?? []).map((image) => ({
    url: vehicleImageUrl(image.storage_path),
    alt: image.alt,
    position: image.position,
    is_cover: image.is_cover,
  }));
  const cover = images[0] ?? null;

  return {
    id: vehicle.id,
    slug: vehicle.slug,
    year: vehicle.year,
    make: vehicle.make,
    model: vehicle.model,
    variant: vehicle.variant,
    price_kes: vehicle.price_kes,
    previous_price_kes: vehicle.previous_price_kes,
    mileage_km: vehicle.mileage_km,
    transmission: vehicle.transmission,
    fuel_type: vehicle.fuel_type,
    body_type: vehicle.body_type,
    condition: vehicle.condition,
    colour: vehicle.colour,
    seats: vehicle.seats,
    doors: vehicle.doors,
    engine_cc: vehicle.engine_cc,
    power_hp: vehicle.power_hp,
    drive: vehicle.drive,
    fuel_economy_kmpl: vehicle.fuel_economy_kmpl,
    battery_kwh: vehicle.battery_kwh,
    range_km: vehicle.range_km,
    rim_size_inch: vehicle.rim_size_inch,
    tyre_size: vehicle.tyre_size,
    owners: vehicle.owners,
    service_history: vehicle.service_history,
    features: vehicle.features ?? [],
    description: vehicle.description,
    published_at: vehicle.published_at,
    updated_at: vehicle.updated_at,
    status:
      vehicle.status === "sold"
        ? "sold"
        : vehicle.status === "reserved"
          ? "reserved"
          : "available",
    coverImage: cover
      ? {
          url: cover.url,
          alt: cover.alt,
        }
      : null,
    images,
  };
}

export async function getSimilarVehicles(
  vehicle: Pick<PublicVehicleDetail, "id" | "make" | "body_type">,
  limit = 4,
): Promise<PublicVehicle[]> {
  const safeLimit = Number.isFinite(limit)
    ? Math.max(0, Math.min(Math.trunc(limit), 8))
    : 4;

  if (safeLimit === 0 || !vehicle.make) {
    return [];
  }

  const supabase = createPublicClient();

  async function fetchMatches(
    column: "make" | "body_type",
    value: string,
  ): Promise<SimilarVehicleRow[]> {
    const { data, error } = await supabase
      .from("vehicles")
      .select(`${VEHICLE_COLUMNS}, published_at`)
      .in("status", IN_STOCK_STATUSES)
      .eq(column, value)
      .neq("id", vehicle.id)
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(safeLimit * 2)
      .returns<SimilarVehicleRow[]>();

    if (error) {
      logQueryError(`getSimilarVehicles ${column}`, error);
      return [];
    }

    return data ?? [];
  }

  const queries: Array<Promise<SimilarVehicleRow[]>> = [
    fetchMatches("make", vehicle.make),
  ];

  if (vehicle.body_type) {
    queries.push(fetchMatches("body_type", vehicle.body_type));
  }

  const batches = await Promise.all(queries);
  const rowsById = new Map<string, SimilarVehicleRow>();

  for (const row of batches.flat()) {
    rowsById.set(row.id, row);
  }

  const rows = [...rowsById.values()]
    .sort((a, b) => {
      const aTime = a.published_at ? Date.parse(a.published_at) : 0;
      const bTime = b.published_at ? Date.parse(b.published_at) : 0;

      return bTime - aTime;
    })
    .slice(0, safeLimit);

  return attachCoverImages(supabase, rows, "getSimilarVehicles");
}

export async function getSiteSettings(): Promise<SiteSettings | null> {
  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("site_settings")
    .select(
      "phone, whatsapp, hours, fuel_price_petrol_kes, fuel_price_diesel_kes, assumed_km_per_year, insurance_rate_pct",
    )
    .eq("id", 1)
    .maybeSingle<{
      phone: string | null;
      whatsapp: string | null;
      hours: string | null;
      fuel_price_petrol_kes: number | null;
      fuel_price_diesel_kes: number | null;
      assumed_km_per_year: number | null;
      insurance_rate_pct: number | null;
    }>();

  if (error) {
    logQueryError("getSiteSettings", error);
    return null;
  }

  if (!data) {
    return null;
  }

  return {
    phone: data.phone,
    whatsapp: data.whatsapp,
    hours: data.hours,
    fuelPricePetrolKes: data.fuel_price_petrol_kes,
    fuelPriceDieselKes: data.fuel_price_diesel_kes,
    assumedKmPerYear: data.assumed_km_per_year,
    insuranceRatePct: data.insurance_rate_pct,
  };
}

export async function getPublishedSlugs(): Promise<PublishedVehicleSlug[]> {
  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("vehicles")
    .select("slug, updated_at")
    .in("status", PUBLISHED_STATUSES)
    .order("updated_at", { ascending: false })
    .returns<Array<{ slug: string; updated_at: string }>>();

  if (error) {
    logQueryError("getPublishedSlugs", error);
    return [];
  }

  return (data ?? []).map((vehicle) => ({
    slug: vehicle.slug,
    updatedAt: vehicle.updated_at,
  }));
}

async function fetchInventoryFacets(): Promise<InventoryFacets> {
  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("vehicles")
    .select("make, year")
    .in("status", ["available", "reserved"])
    .returns<Array<{ make: string; year: number }>>();

  if (error) {
    logQueryError("getInventoryFacets", error);
    return {
      makes: [],
      oldestYear: new Date().getFullYear(),
      totalInStock: 0,
    };
  }

  const rows = data ?? [];
  const makes = [
    ...new Set(
      rows
        .map((row) => row.make?.trim())
        .filter((make): make is string => Boolean(make)),
    ),
  ].sort((a, b) => a.localeCompare(b));
  const years = rows
    .map((row) => row.year)
    .filter((year) => Number.isInteger(year) && year > 0);
  const oldestYear =
    years.length > 0 ? Math.min(...years) : new Date().getFullYear();

  return {
    makes,
    oldestYear,
    totalInStock: rows.length,
  };
}

export const getInventoryFacets = unstable_cache(
  fetchInventoryFacets,
  ["inventory-facets"],
  { revalidate: 300, tags: ["cars"] },
);

async function fetchCarsPage(filters: CarsQuery): Promise<CarsPageResult> {
  const supabase = createPublicClient();

  function applyFilters(
    query: ReturnType<
      ReturnType<typeof supabase.from>["select"]
    >,
  ) {
    let next = query.in("status", ["available", "reserved"]);

    if (filters.make) {
      next = next.eq("make", filters.make);
    }

    if (filters.body) {
      next = next.eq("body_type", filters.body);
    }

    if (filters.fuel) {
      next = next.eq("fuel_type", filters.fuel);
    }

    if (filters.transmission) {
      next = next.eq("transmission", filters.transmission);
    }

    if (filters.maxPrice) {
      next = next.lte("price_kes", filters.maxPrice);
    }

    if (filters.minYear) {
      next = next.gte("year", filters.minYear);
    }

    for (const token of keywordTokens(filters.q)) {
      const like = `%${token}%`;
      const matches = [
        `make.ilike.${like}`,
        `model.ilike.${like}`,
        `variant.ilike.${like}`,
      ];

      if (/^\d{4}$/.test(token)) {
        matches.push(`year.eq.${token}`);
      }

      next = next.or(matches.join(","));
    }

    return next;
  }

  const { count, error: countError } = await applyFilters(
    supabase.from("vehicles").select("id", { count: "exact", head: true }),
  );

  if (countError) {
    logQueryError("getCarsPage count", countError);
    return {
      vehicles: [],
      total: 0,
      page: 1,
      totalPages: 1,
      pageSize: CARS_PAGE_SIZE,
    };
  }

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / CARS_PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);

  if (total === 0) {
    return {
      vehicles: [],
      total,
      page: 1,
      totalPages,
      pageSize: CARS_PAGE_SIZE,
    };
  }

  const from = (page - 1) * CARS_PAGE_SIZE;
  const to = from + CARS_PAGE_SIZE - 1;

  let query = applyFilters(
    supabase.from("vehicles").select(VEHICLE_COLUMNS),
  );

  switch (filters.sort) {
    case "price_asc":
      query = query
        .order("price_kes", { ascending: true })
        .order("published_at", { ascending: false, nullsFirst: false });
      break;
    case "price_desc":
      query = query
        .order("price_kes", { ascending: false })
        .order("published_at", { ascending: false, nullsFirst: false });
      break;
    case "mileage_asc":
      query = query
        .order("mileage_km", { ascending: true, nullsFirst: false })
        .order("published_at", { ascending: false, nullsFirst: false });
      break;
    case "year_desc":
      query = query
        .order("year", { ascending: false })
        .order("published_at", { ascending: false, nullsFirst: false });
      break;
    default:
      query = query
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });
  }

  const { data, error } = await query.range(from, to);

  if (error) {
    logQueryError("getCarsPage", error);
    return {
      vehicles: [],
      total: 0,
      page: 1,
      totalPages: 1,
      pageSize: CARS_PAGE_SIZE,
    };
  }

  const vehicles = await attachCoverImages(
    supabase,
    (data ?? []) as VehicleRow[],
    "getCarsPage",
  );

  return {
    vehicles,
    total,
    page,
    totalPages,
    pageSize: CARS_PAGE_SIZE,
  };
}

export const getCarsPage = unstable_cache(fetchCarsPage, ["cars-page"], {
  revalidate: 300,
  tags: ["cars"],
});

export async function trackSearchEvent(input: {
  filters: Record<string, string | number>;
  results: number;
}): Promise<void> {
  try {
    const supabase = createPublicClient();

    const rpc = supabase.rpc as unknown as (
      fn: string,
      args: Record<string, unknown>,
    ) => Promise<unknown>;

    await rpc("track_search", {
      p_filters: input.filters,
      p_results: input.results,
      p_source: "direct",
      p_device: "desktop",
    });
  } catch {
    // Analytics must never block or break a page render.
  }
}

export async function trackVehicleEvent(input: {
  vehicleId: string;
  event: "view" | "call_click" | "whatsapp_click" | "share_click";
  source: string;
  device: string;
}): Promise<void> {
  try {
    const supabase = createPublicClient();

    const rpc = supabase.rpc as unknown as (
      fn: string,
      args: Record<string, unknown>,
    ) => Promise<unknown>;

    await rpc("track_vehicle_event", {
      p_vehicle_id: input.vehicleId,
      p_event: input.event,
      p_source: input.source,
      p_device: input.device,
    });
  } catch {
    // Analytics must never affect the visitor.
  }
}
