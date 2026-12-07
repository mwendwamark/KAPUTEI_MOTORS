import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "@/components/Container/Container";
import Navbar from "@/components/Navbar/Navbar";
import VehicleCard from "@/components/vehicles/VehicleCard";
import EnquiryForm from "@/components/vehicles/EnquiryForm";
import VehicleCostPanel from "@/components/vehicles/VehicleCostPanel";
import VehicleDetails from "@/components/vehicles/VehicleDetails";
import VehicleGallery from "@/components/vehicles/VehicleGallery";
import VehicleKeySpecs from "@/components/vehicles/VehicleKeySpecs";
import VehicleSummary from "@/components/vehicles/VehicleSummary";
import VehicleViewTracker from "@/components/vehicles/VehicleViewTracker";
import {
  getPublishedSlugs,
  getSimilarVehicles,
  getSiteSettings,
  getVehicleBySlug,
  type PublicVehicleDetail,
} from "@/lib/public/vehicles";
import { absoluteUrl } from "@/lib/site";
import {
  BODY_TYPES,
  FUEL_TYPES,
  TRANSMISSIONS,
} from "@/lib/vehicles/options";
import styles from "./vehicle-detail.module.css";

export const revalidate = 300;
export const dynamicParams = true;

const priceFormatter = new Intl.NumberFormat("en-KE", {
  maximumFractionDigits: 0,
});

function formatPrice(value: number): string {
  return `KES ${priceFormatter.format(value)}`;
}

function optionLabel(
  options: readonly { value: string; label: string }[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

function vehicleName(vehicle: PublicVehicleDetail): string {
  const variant = vehicle.variant?.trim();

  return `${vehicle.year} ${vehicle.make} ${vehicle.model}${
    variant ? ` ${variant}` : ""
  }`;
}

function shortName(vehicle: PublicVehicleDetail): string {
  return `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
}

function metaDescription(vehicle: PublicVehicleDetail): string {
  const specs = [
    vehicle.mileage_km !== null
      ? `${priceFormatter.format(vehicle.mileage_km)} km`
      : null,
    vehicle.transmission
      ? optionLabel(TRANSMISSIONS, vehicle.transmission)
      : null,
    vehicle.fuel_type ? optionLabel(FUEL_TYPES, vehicle.fuel_type) : null,
  ].filter((spec): spec is string => Boolean(spec));

  return [
    `${shortName(vehicle)} for sale at Kaputei Motors.`,
    specs.length > 0 ? `${specs.join(", ")}.` : null,
    `${formatPrice(vehicle.price_kes)}.`,
    "Enquire or book a viewing.",
  ]
    .filter((part): part is string => Boolean(part))
    .join(" ");
}

function buildJsonLd(vehicle: PublicVehicleDetail) {
  const url = absoluteUrl(`/cars/${vehicle.slug}`);
  const name = vehicleName(vehicle);
  const description = vehicle.description?.trim() || metaDescription(vehicle);
  const availability =
    vehicle.status === "sold"
      ? "https://schema.org/SoldOut"
      : "https://schema.org/InStock";
  const itemCondition =
    vehicle.condition === "new"
      ? "https://schema.org/NewCondition"
      : "https://schema.org/UsedCondition";
  const images = vehicle.images.map((image) => image.url);

  const car: Record<string, unknown> = {
    "@type": "Car",
    "@id": `${url}#vehicle`,
    name,
    url,
    description,
    brand: {
      "@type": "Brand",
      name: vehicle.make,
    },
    model: vehicle.model,
    vehicleModelDate: String(vehicle.year),
    itemCondition,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "KES",
      price: vehicle.price_kes,
      availability,
      itemCondition,
      seller: {
        "@type": "AutoDealer",
        name: "Kaputei Motors",
        url: absoluteUrl("/"),
      },
    },
  };

  if (images.length > 0) {
    car.image = images;
  }

  if (vehicle.body_type) {
    car.bodyType = optionLabel(BODY_TYPES, vehicle.body_type);
  }

  if (vehicle.colour) {
    car.color = vehicle.colour;
  }

  if (vehicle.fuel_type) {
    car.fuelType = optionLabel(FUEL_TYPES, vehicle.fuel_type);
  }

  if (vehicle.transmission) {
    car.vehicleTransmission = optionLabel(
      TRANSMISSIONS,
      vehicle.transmission,
    );
  }

  if (vehicle.doors !== null) {
    car.numberOfDoors = vehicle.doors;
  }

  if (vehicle.seats !== null) {
    car.seatingCapacity = vehicle.seats;
  }

  if (vehicle.mileage_km !== null) {
    car.mileageFromOdometer = {
      "@type": "QuantitativeValue",
      value: vehicle.mileage_km,
      unitCode: "KMT",
    };
  }

  if (vehicle.engine_cc !== null) {
    car.vehicleEngine = {
      "@type": "EngineSpecification",
      engineDisplacement: {
        "@type": "QuantitativeValue",
        value: vehicle.engine_cc,
        unitCode: "CMQ",
      },
    };
  }

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: absoluteUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Cars",
        item: absoluteUrl("/cars"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name,
        item: url,
      },
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [car, breadcrumb],
  };
}

export async function generateStaticParams() {
  const slugs = await getPublishedSlugs();

  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await getVehicleBySlug(slug);

  if (!vehicle) {
    return {
      title: "Car not found",
      robots: { index: false, follow: true },
    };
  }

  const name = vehicleName(vehicle);
  const title = `${name} for Sale in Kenya | Kaputei Motors`;
  const description = metaDescription(vehicle);
  const url = absoluteUrl(`/cars/${vehicle.slug}`);
  const cover = vehicle.coverImage;
  const imageAlt =
    cover?.alt?.trim() || `${shortName(vehicle)} at Kaputei Motors`;
  const images = cover
    ? [{ url: cover.url, alt: imageAlt }]
    : undefined;

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: `/cars/${vehicle.slug}`,
    },
    openGraph: {
      type: "website",
      url,
      siteName: "Kaputei Motors",
      title,
      description,
      images,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title,
      description,
      images: cover ? [cover.url] : undefined,
    },
  };
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vehicle = await getVehicleBySlug(slug);

  if (!vehicle) {
    notFound();
  }

  const [settings, similar] = await Promise.all([
    getSiteSettings(),
    getSimilarVehicles(vehicle, 4),
  ]);
  const title = shortName(vehicle);
  const similarHref = similar.length > 0 ? "#similar" : "/cars";
  const galleryImages = vehicle.images.map((image) => ({
    url: image.url,
    alt: image.alt,
  }));
  const jsonLd = JSON.stringify(buildJsonLd(vehicle)).replace(
    /</g,
    "\\u003c",
  );

  return (
    <>
      <Navbar variant="dark-links" pathname="/cars" />
      <main
        id="main"
        tabIndex={-1}
        className={styles.main}
        data-surface="light"
      >
        <Container>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/cars">Cars</Link>
              </li>
              <li>
                <span aria-current="page">{title}</span>
              </li>
            </ol>
          </nav>

          <div className={styles.hero}>
            <VehicleGallery images={galleryImages} title={title} />
            <VehicleSummary
              vehicle={vehicle}
              settings={settings}
              similarHref={similarHref}
            />
          </div>

          <VehicleKeySpecs vehicle={vehicle} />

          <div className={styles.contentLayout}>
            <VehicleDetails vehicle={vehicle} />
            <VehicleCostPanel vehicle={vehicle} settings={settings} />
          </div>

          <div className={styles.enquirySection}>
            <EnquiryForm
              vehicleId={vehicle.id}
              vehicleTitle={title}
              sold={vehicle.status === "sold"}
              similarHref={similarHref}
            />
          </div>

          {similar.length > 0 ? (
            <section
              className={styles.similar}
              id="similar"
              aria-labelledby="similar-heading"
            >
              <div className={styles.similarHeader}>
                <h2 className={styles.similarTitle} id="similar-heading">
                  More like this
                </h2>
                <Link className={styles.similarLink} href="/cars">
                  View all cars
                </Link>
              </div>

              <div className={styles.similarGrid}>
                {similar.map((item) => (
                  <VehicleCard
                    key={item.slug}
                    vehicle={item}
                    sizes="(min-width:1280px) 24vw, (min-width:960px) 31vw, (min-width:600px) 45vw, 92vw"
                  />
                ))}
              </div>
            </section>
          ) : null}
        </Container>

        <VehicleViewTracker vehicleId={vehicle.id} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      </main>
    </>
  );
}
