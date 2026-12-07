import { z } from "zod";
import {
  BODY_TYPES,
  FUEL_TYPES,
  MIN_VEHICLE_YEAR,
  TRANSMISSIONS,
} from "@/lib/vehicles/options";

export const CARS_PAGE_SIZE = 12;
export const MAX_KEYWORD_LENGTH = 60;
export const MAX_KEYWORD_TOKENS = 8;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "mileage_asc", label: "Mileage: low to high" },
  { value: "year_desc", label: "Year: newest first" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export const MAX_PRICE_OPTIONS = [
  500000, 1000000, 1500000, 2000000, 3000000, 4000000, 5000000, 7000000,
  10000000,
] as const;

export type CarsQuery = {
  q?: string;
  make?: string;
  body?: string;
  fuel?: string;
  transmission?: string;
  maxPrice?: number;
  minYear?: number;
  sort: SortOption;
  page: number;
};

export type RawSearchParams = Record<
  string,
  string | string[] | undefined
>;

const BODY_VALUES = BODY_TYPES.map((option) => option.value);
const FUEL_VALUES = FUEL_TYPES.map((option) => option.value);
const TRANSMISSION_VALUES = TRANSMISSIONS.map((option) => option.value);
const SORT_VALUES = SORT_OPTIONS.map((option) => option.value);
const CURRENT_YEAR = new Date().getFullYear();

function singleValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? undefined : value;
}

function oneOf(values: readonly string[]) {
  return z
    .string()
    .refine((value) => values.includes(value))
    .catch("")
    .transform((value) => (value.length > 0 ? value : undefined));
}

const qSchema = z
  .string()
  .catch("")
  .transform((value) =>
    value
      .trim()
      .slice(0, MAX_KEYWORD_LENGTH)
      .replace(/[^A-Za-z0-9 -]+/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  )
  .transform((value) => (value.length > 0 ? value : undefined));

const makeSchema = z
  .string()
  .trim()
  .max(40)
  .refine((value) => /^[A-Za-z0-9 .&'+-]+$/.test(value))
  .catch("")
  .transform((value) => (value.length > 0 ? value : undefined));

const bodySchema = oneOf(BODY_VALUES);
const fuelSchema = oneOf(FUEL_VALUES);
const transmissionSchema = oneOf(TRANSMISSION_VALUES);
const sortSchema = oneOf(SORT_VALUES);

const maxPriceSchema = z
  .coerce
  .number()
  .int()
  .refine((value) =>
    (MAX_PRICE_OPTIONS as readonly number[]).includes(value),
  )
  .catch(0)
  .transform((value) => (value > 0 ? value : undefined));

const minYearSchema = z
  .coerce
  .number()
  .int()
  .min(MIN_VEHICLE_YEAR)
  .max(CURRENT_YEAR)
  .catch(0)
  .transform((value) => (value > 0 ? value : undefined));

const pageSchema = z.coerce.number().int().min(1).max(100000).catch(1);

export function keywordTokens(q: string | undefined): string[] {
  if (!q) {
    return [];
  }

  return q
    .split(" ")
    .filter((token) => token.length > 0)
    .slice(0, MAX_KEYWORD_TOKENS);
}

export function parseCarsQuery(raw: RawSearchParams): CarsQuery {
  const q = qSchema.parse(singleValue(raw.q));
  const make = makeSchema.parse(singleValue(raw.make));
  const body = bodySchema.parse(singleValue(raw.body));
  const fuel = fuelSchema.parse(singleValue(raw.fuel));
  const transmission = transmissionSchema.parse(singleValue(raw.transmission));
  const maxPrice =
    maxPriceSchema.parse(singleValue(raw.max_price)) ?? undefined;
  const minYear = minYearSchema.parse(singleValue(raw.min_year)) ?? undefined;
  const sort = (sortSchema.parse(singleValue(raw.sort)) ??
    "newest") as SortOption;
  const page = pageSchema.parse(singleValue(raw.page));

  return {
    q,
    make,
    body,
    fuel,
    transmission,
    maxPrice,
    minYear,
    sort,
    page,
  };
}

export function hasActiveFilters(query: CarsQuery): boolean {
  return Boolean(
    query.q ??
      query.make ??
      query.body ??
      query.fuel ??
      query.transmission ??
      query.maxPrice ??
      query.minYear,
  );
}

export function filterCount(query: CarsQuery): number {
  return [
    query.q,
    query.make,
    query.body,
    query.fuel,
    query.transmission,
    query.maxPrice,
    query.minYear,
  ].filter((value) => value !== undefined && value !== "").length;
}

export function isNonIndexable(query: CarsQuery): boolean {
  return (
    hasActiveFilters(query) ||
    query.sort !== "newest" ||
    query.page > 1
  );
}

export function isSearchOrFilter(query: CarsQuery): boolean {
  return hasActiveFilters(query);
}

export function buildCarsHref(
  query: CarsQuery,
  overrides: Partial<CarsQuery> = {},
): string {
  const merged = { ...query, ...overrides };
  const params = new URLSearchParams();

  if (merged.q) {
    params.set("q", merged.q);
  }

  if (merged.make) {
    params.set("make", merged.make);
  }

  if (merged.body) {
    params.set("body", merged.body);
  }

  if (merged.fuel) {
    params.set("fuel", merged.fuel);
  }

  if (merged.transmission) {
    params.set("transmission", merged.transmission);
  }

  if (merged.maxPrice) {
    params.set("max_price", String(merged.maxPrice));
  }

  if (merged.minYear) {
    params.set("min_year", String(merged.minYear));
  }

  if (merged.sort && merged.sort !== "newest") {
    params.set("sort", merged.sort);
  }

  if (merged.page && merged.page > 1) {
    params.set("page", String(merged.page));
  }

  const search = params.toString();

  return search ? `/cars?${search}` : "/cars";
}
