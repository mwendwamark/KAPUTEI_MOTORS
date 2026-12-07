import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";
import Button from "@/components/Button/Button";
import Container from "@/components/Container/Container";
import Navbar from "@/components/Navbar/Navbar";
import FilterDisclosure from "@/components/cars/FilterDisclosure";
import VehicleCard from "@/components/vehicles/VehicleCard";
import {
  buildCarsHref,
  filterCount,
  isNonIndexable,
  isSearchOrFilter,
  MAX_PRICE_OPTIONS,
  parseCarsQuery,
  SORT_OPTIONS,
  type CarsQuery,
  type RawSearchParams,
} from "@/lib/cars/query";
import {
  getCarsPage,
  getInventoryFacets,
  trackSearchEvent,
} from "@/lib/public/vehicles";
import { absoluteUrl } from "@/lib/site";
import {
  BODY_TYPES,
  FUEL_TYPES,
  TRANSMISSIONS,
} from "@/lib/vehicles/options";
import styles from "./cars.module.css";

const priceFormatter = new Intl.NumberFormat("en-KE", {
  maximumFractionDigits: 0,
});

const PAGE_TITLE = "Used Cars for Sale in Kenya | Kaputei Motors";
const PAGE_DESCRIPTION =
  "Browse used cars for sale at Kaputei Motors in Kenya. Locally used SUVs, sedans and more, with clear pricing and straightforward advice.";

function priceLabel(value: number) {
  return `KES ${priceFormatter.format(value)}`;
}

function resolveQuery(
  query: CarsQuery,
  facets: { makes: string[]; oldestYear: number },
): CarsQuery {
  return {
    ...query,
    make:
      query.make && facets.makes.includes(query.make)
        ? query.make
        : undefined,
    minYear:
      query.minYear && query.minYear >= facets.oldestYear
        ? query.minYear
        : undefined,
  };
}

function optionLabel(
  options: readonly { value: string; label: string }[],
  value: string | undefined,
) {
  if (!value) {
    return "";
  }

  return (
    options.find((option) => option.value === value)?.label ?? value
  );
}

function analyticsFilters(query: CarsQuery): Record<string, string | number> {
  const filters: Record<string, string | number> = {};

  if (query.q) {
    filters.q = query.q.slice(0, 40).toLowerCase();
  }

  if (query.make) {
    filters.make = query.make;
  }

  if (query.body) {
    filters.body = query.body;
  }

  if (query.fuel) {
    filters.fuel = query.fuel;
  }

  if (query.transmission) {
    filters.transmission = query.transmission;
  }

  if (query.maxPrice) {
    filters.max_price = query.maxPrice;
  }

  if (query.minYear) {
    filters.min_year = query.minYear;
  }

  if (query.sort !== "newest") {
    filters.sort = query.sort;
  }

  return filters;
}

function pageItems(
  current: number,
  total: number,
): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = new Set([1, total, current - 1, current, current + 1]);

  if (current <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }

  if (current >= total - 2) {
    pages.add(total - 1);
    pages.add(total - 2);
    pages.add(total - 3);
  }

  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const items: Array<number | "ellipsis"> = [];
  let previous = 0;

  for (const page of sorted) {
    if (page - previous > 1) {
      items.push("ellipsis");
    }

    items.push(page);
    previous = page;
  }

  return items;
}

function Pagination({
  query,
  page,
  totalPages,
}: {
  query: CarsQuery;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <ul className={styles.pageList}>
        <li>
          {page > 1 ? (
            <Link
              className={styles.pageLink}
              href={buildCarsHref(query, { page: page - 1 })}
              rel="prev"
            >
              Previous
            </Link>
          ) : (
            <span className={styles.pageDisabled} aria-disabled="true">
              Previous
            </span>
          )}
        </li>

        {pageItems(page, totalPages).map((item, index) =>
          item === "ellipsis" ? (
            <li key={`ellipsis-${index}`}>
              <span className={styles.pageEllipsis} aria-hidden="true">
                …
              </span>
            </li>
          ) : item === page ? (
            <li key={item}>
              <span className={styles.pageCurrent} aria-current="page">
                {item}
              </span>
            </li>
          ) : (
            <li key={item}>
              <Link
                className={styles.pageLink}
                href={buildCarsHref(query, { page: item })}
                aria-label={`Page ${item}`}
              >
                {item}
              </Link>
            </li>
          ),
        )}

        <li>
          {page < totalPages ? (
            <Link
              className={styles.pageLink}
              href={buildCarsHref(query, { page: page + 1 })}
              rel="next"
            >
              Next
            </Link>
          ) : (
            <span className={styles.pageDisabled} aria-disabled="true">
              Next
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const parsed = parseCarsQuery(await searchParams);
  const facets = await getInventoryFacets();
  const query = resolveQuery(parsed, facets);
  const data = await getCarsPage(query);
  const pagination: Metadata["pagination"] = {};

  if (data.page > 1) {
    pagination.previous = absoluteUrl(
      buildCarsHref(query, { page: data.page - 1 }),
    );
  }

  if (data.page < data.totalPages) {
    pagination.next = absoluteUrl(
      buildCarsHref(query, { page: data.page + 1 }),
    );
  }

  return {
    title: {
      absolute: PAGE_TITLE,
    },
    description: PAGE_DESCRIPTION,
    alternates: {
      canonical: "/cars",
    },
    robots: isNonIndexable(query)
      ? { index: false, follow: true }
      : undefined,
    pagination:
      pagination.previous || pagination.next ? pagination : undefined,
  };
}

export default async function CarsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const parsed = parseCarsQuery(await searchParams);
  const facets = await getInventoryFacets();
  const query = resolveQuery(parsed, facets);
  const data = await getCarsPage(query);

  if (query.page === 1 && isSearchOrFilter(query)) {
    const filters = analyticsFilters(query);

    after(() =>
      trackSearchEvent({
        filters,
        results: data.total,
      }),
    );
  }

  const currentYear = new Date().getFullYear();
  const minYearOptions = Array.from(
    {
      length: Math.max(currentYear - facets.oldestYear + 1, 1),
    },
    (_, index) => currentYear - index,
  );
  const activeFilters = [
    query.q
      ? {
          key: "q",
          label: `Search: ${query.q}`,
          href: buildCarsHref(query, { q: undefined }),
        }
      : null,
    query.make
      ? {
          key: "make",
          label: `Make: ${query.make}`,
          href: buildCarsHref(query, { make: undefined }),
        }
      : null,
    query.body
      ? {
          key: "body",
          label: `Body: ${optionLabel(BODY_TYPES, query.body)}`,
          href: buildCarsHref(query, { body: undefined }),
        }
      : null,
    query.fuel
      ? {
          key: "fuel",
          label: `Fuel: ${optionLabel(FUEL_TYPES, query.fuel)}`,
          href: buildCarsHref(query, { fuel: undefined }),
        }
      : null,
    query.transmission
      ? {
          key: "transmission",
          label: `Gearbox: ${optionLabel(TRANSMISSIONS, query.transmission)}`,
          href: buildCarsHref(query, { transmission: undefined }),
        }
      : null,
    query.maxPrice
      ? {
          key: "max_price",
          label: `Up to ${priceLabel(query.maxPrice)}`,
          href: buildCarsHref(query, { maxPrice: undefined }),
        }
      : null,
    query.minYear
      ? {
          key: "min_year",
          label: `From ${query.minYear}`,
          href: buildCarsHref(query, { minYear: undefined }),
        }
      : null,
  ].filter((filter): filter is NonNullable<typeof filter> => Boolean(filter));
  const inventoryIsEmpty = facets.totalInStock === 0;
  const resultLabel =
    data.total === 0
      ? "No cars"
      : `${data.total} ${data.total === 1 ? "car" : "cars"}`;

  return (
    <>
      <Navbar variant="dark-links" pathname="/cars" />
      <main id="main" tabIndex={-1} className={styles.main} data-surface="light">
        <Container>
          <header className={styles.header}>
            <p className={styles.eyebrow}>Inventory</p>
            <h1 className={styles.title}>Cars for sale</h1>
            <p className={styles.intro}>
              Locally used cars, chosen with care and priced clearly. Search
              the current stock or narrow it down to the car you need.
            </p>
            <p className={styles.count}>{resultLabel}</p>
          </header>

          <div className={styles.layout}>
            <aside className={styles.sidebar}>
              <FilterDisclosure activeCount={filterCount(query)}>
                <form
                  className={styles.filters}
                  action="/cars"
                  method="get"
                >
                  <h2 className={styles.srOnly}>Filters</h2>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="filter-q">
                      Keyword
                    </label>
                    <input
                      className={styles.control}
                      id="filter-q"
                      name="q"
                      type="search"
                      defaultValue={query.q ?? ""}
                      placeholder="Make, model or year"
                      autoComplete="off"
                      maxLength={60}
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="filter-make">
                      Make
                    </label>
                    <select
                      className={styles.control}
                      id="filter-make"
                      name="make"
                      defaultValue={query.make ?? ""}
                    >
                      <option value="">Any make</option>
                      {query.make && !facets.makes.includes(query.make) ? (
                        <option value={query.make}>{query.make}</option>
                      ) : null}
                      {facets.makes.map((make) => (
                        <option key={make} value={make}>
                          {make}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="filter-body">
                      Body type
                    </label>
                    <select
                      className={styles.control}
                      id="filter-body"
                      name="body"
                      defaultValue={query.body ?? ""}
                    >
                      <option value="">Any body type</option>
                      {BODY_TYPES.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="filter-fuel">
                      Fuel
                    </label>
                    <select
                      className={styles.control}
                      id="filter-fuel"
                      name="fuel"
                      defaultValue={query.fuel ?? ""}
                    >
                      <option value="">Any fuel</option>
                      {FUEL_TYPES.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label
                      className={styles.label}
                      htmlFor="filter-transmission"
                    >
                      Gearbox
                    </label>
                    <select
                      className={styles.control}
                      id="filter-transmission"
                      name="transmission"
                      defaultValue={query.transmission ?? ""}
                    >
                      <option value="">Any gearbox</option>
                      {TRANSMISSIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label
                      className={styles.label}
                      htmlFor="filter-max-price"
                    >
                      Maximum price
                    </label>
                    <select
                      className={styles.control}
                      id="filter-max-price"
                      name="max_price"
                      defaultValue={
                        query.maxPrice ? String(query.maxPrice) : ""
                      }
                    >
                      <option value="">Any price</option>
                      {MAX_PRICE_OPTIONS.map((price) => (
                        <option key={price} value={price}>
                          Up to {priceLabel(price)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="filter-min-year">
                      From year
                    </label>
                    <select
                      className={styles.control}
                      id="filter-min-year"
                      name="min_year"
                      defaultValue={
                        query.minYear ? String(query.minYear) : ""
                      }
                    >
                      <option value="">Any year</option>
                      {query.minYear &&
                      (query.minYear < facets.oldestYear ||
                        query.minYear > currentYear) ? (
                        <option value={query.minYear}>{query.minYear}</option>
                      ) : null}
                      {minYearOptions.map((year) => (
                        <option key={year} value={year}>
                          {year} or newer
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="filter-sort">
                      Sort by
                    </label>
                    <select
                      className={styles.control}
                      id="filter-sort"
                      name="sort"
                      defaultValue={query.sort}
                    >
                      {SORT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formActions}>
                    <Button type="submit" variant="solid" tone="black" fullWidth>
                      Apply filters
                    </Button>
                    <Link className={styles.clearLink} href="/cars">
                      Clear all
                    </Link>
                  </div>
                </form>
              </FilterDisclosure>
            </aside>

            <div className={styles.results}>
              {activeFilters.length > 0 ? (
                <div className={styles.activeFilters}>
                  <p className={styles.activeLabel}>Active filters</p>
                  <ul className={styles.activeList}>
                    {activeFilters.map((filter) => (
                      <li key={filter.key}>
                        <Link
                          className={styles.activeChip}
                          href={filter.href}
                          aria-label={`Remove ${filter.label} filter`}
                        >
                          <span>{filter.label}</span>
                          <span aria-hidden="true">×</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <h2 className={styles.srOnly}>Results</h2>

              {data.total > 0 ? (
                <div className={styles.grid}>
                  {data.vehicles.map((vehicle, index) => (
                    <VehicleCard
                      key={vehicle.slug}
                      vehicle={vehicle}
                      priority={index < 2}
                      sizes="(min-width:1280px) 24vw, (min-width:1024px) 38vw, (min-width:600px) 45vw, 92vw"
                    />
                  ))}
                </div>
              ) : inventoryIsEmpty ? (
                <div className={styles.empty}>
                  <p className={styles.emptyTitle}>
                    New arrivals are on their way.
                  </p>
                  <p className={styles.emptyText}>
                    Call or WhatsApp us to ask what is coming in.
                  </p>
                  <div className={styles.emptyAction}>
                    <Button href="/contact" variant="outline" tone="black">
                      Contact us
                    </Button>
                  </div>
                </div>
              ) : (
                <div className={styles.empty}>
                  <p className={styles.emptyTitle}>
                    No cars match these filters.
                  </p>
                  <p className={styles.emptyText}>
                    Try a different search, or clear the filters to see
                    everything in stock.
                  </p>
                  <div className={styles.emptyAction}>
                    <Button href="/cars" variant="solid" tone="black">
                      Clear all filters
                    </Button>
                  </div>
                  <p className={styles.callLine}>
                    Call or WhatsApp us on{" "}
                    <a className={styles.callLink} href="tel:+254768201893">
                      0768 201 893
                    </a>
                    .
                  </p>
                </div>
              )}

              <Pagination
                query={query}
                page={data.page}
                totalPages={data.totalPages}
              />
            </div>
          </div>
        </Container>
      </main>
    </>
  );
}
