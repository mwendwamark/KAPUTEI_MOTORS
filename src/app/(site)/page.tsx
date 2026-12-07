import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Button from "@/components/Button/Button";
import Container from "@/components/Container/Container";
import Hero from "@/components/Hero/Hero";
import Navbar from "@/components/Navbar/Navbar";
import VehicleCard from "@/components/vehicles/VehicleCard";
import { HERO_SLIDES } from "@/data/heroSlides";
import { getBodyTypesInStock, getLatestVehicles } from "@/lib/public/vehicles";
import { BODY_TYPES } from "@/lib/vehicles/options";
import { cn } from "@/lib/cn";
import styles from "./page.module.css";

export const revalidate = 300;

const title = "Kaputei Motors | Clean cars. Chosen with care.";
const description =
  "Browse quality used cars at Kaputei Motors in Kenya. Carefully chosen vehicles, clear pricing and straightforward advice.";
const firstImage = HERO_SLIDES[0];

const bodyTypeLabels: ReadonlyMap<string, string> = new Map(
  BODY_TYPES.map(({ value, label }) => [value, label]),
);

export const metadata: Metadata = {
  title: {
    absolute: title,
  },
  description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Kaputei Motors",
    locale: "en_KE",
    type: "website",
    images: [
      {
        url: firstImage.image,
        width: 2400,
        height: 1350,
        alt: firstImage.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [firstImage.image],
  },
};

export default async function Home() {
  const [vehicles, bodyTypes] = await Promise.all([
    getLatestVehicles(),
    getBodyTypesInStock(),
  ]);

  return (
    <>
      <Navbar variant="light-links" pathname="/" />
      <main id="main" tabIndex={-1}>
        <Hero />

        <section
          className={styles.discover}
          data-surface="light"
          aria-labelledby="discover-title"
        >
          <Container>
            <div className={styles.discoverTop}>
              <div className={styles.discoverHeading}>
                <p className={styles.eyebrow}>
                  Locally used. Carefully chosen.
                </p>
                <h2 id="discover-title" className={styles.discoverTitle}>
                  Find your next{" "}
                  <br />
                  <span className={styles.discoverAccent}>good drive.</span>
                </h2>
              </div>

              <form
                className={styles.search}
                action="/cars"
                method="get"
                role="search"
                aria-label="Search cars"
              >
                <label className={styles.srOnly} htmlFor="car-search">
                  Search cars
                </label>
                <div className={styles.searchField}>
                  <HugeiconsIcon
                    className={styles.searchIcon}
                    icon={Search01Icon}
                    size={18}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <input
                    className={styles.searchInput}
                    id="car-search"
                    type="text"
                    name="q"
                    placeholder="Search make, model or year"
                    autoComplete="off"
                  />
                </div>
                <button
                  className={styles.srOnly}
                  type="submit"
                  tabIndex={-1}
                >
                  Search
                </button>
              </form>
            </div>

            <nav className={styles.chips} aria-label="Filter cars by body type">
              <Link
                className={cn(styles.chip, styles.chipActive)}
                href="/cars"
                prefetch={false}
              >
                All cars
              </Link>
              {bodyTypes.map(({ value }) => (
                <Link
                  key={value}
                  className={styles.chip}
                  href={`/cars?body=${encodeURIComponent(value)}`}
                  prefetch={false}
                >
                  {bodyTypeLabels.get(value) ?? value}
                </Link>
              ))}
            </nav>
          </Container>
        </section>

        <section
          className={styles.latest}
          data-surface="light"
          aria-labelledby="latest-title"
        >
          <Container>
            <div className={styles.sectionHead}>
              <div className={styles.sectionTitleGroup}>
                <p className={styles.sectionIndex} aria-hidden="true">
                  01
                </p>
                <h2 id="latest-title" className={styles.sectionTitle}>
                  Latest arrivals
                </h2>
              </div>

              <Link className={styles.seeAll} href="/cars" prefetch={false}>
                See all
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={16}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className={styles.grid}>
              {vehicles.length > 0 ? (
                vehicles.map((vehicle) => (
                  <VehicleCard key={vehicle.slug} vehicle={vehicle} />
                ))
              ) : (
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
              )}
            </div>
          </Container>
        </section>
      </main>
    </>
  );
}
