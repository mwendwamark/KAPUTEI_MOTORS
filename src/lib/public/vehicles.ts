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
