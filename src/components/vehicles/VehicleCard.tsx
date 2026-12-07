import Image from "next/image";
import Link from "next/link";
import LogoMark from "@/components/Logo/LogoMark";
import Pill from "@/components/Pill/Pill";
import { cn } from "@/lib/cn";
import { BODY_TYPES, FUEL_TYPES, TRANSMISSIONS } from "@/lib/vehicles/options";
import type { PublicVehicle } from "@/lib/public/vehicles";
import styles from "./VehicleCard.module.css";

const priceFormatter = new Intl.NumberFormat("en-KE", {
  maximumFractionDigits: 0,
});
const mileageFormatter = new Intl.NumberFormat("en-KE");

function formatPrice(price: number) {
  return `KES ${priceFormatter.format(price)}`;
}

function optionLabel(
  options: readonly { value: string; label: string }[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

export default function VehicleCard({
  vehicle,
  priority = false,
  sizes = "(min-width:1280px) 25vw, (min-width:960px) 33vw, (min-width:600px) 50vw, 100vw",
}: {
  vehicle: PublicVehicle;
  priority?: boolean;
  sizes?: string;
}) {
  const title = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  const bodyTypeLabel = vehicle.body_type
    ? optionLabel(BODY_TYPES, vehicle.body_type)
    : null;
  const isReserved = vehicle.status === "reserved";
  const isReduced =
    vehicle.previous_price_kes !== null &&
    vehicle.previous_price_kes > vehicle.price_kes;
  const meta = [
    vehicle.mileage_km !== null
      ? `${mileageFormatter.format(vehicle.mileage_km)} km`
      : null,
    vehicle.transmission
      ? optionLabel(TRANSMISSIONS, vehicle.transmission)
      : null,
    vehicle.fuel_type ? optionLabel(FUEL_TYPES, vehicle.fuel_type) : null,
  ].filter((value): value is string => Boolean(value));
  const imageAlt =
    vehicle.coverImage?.alt?.trim() ||
    [title, bodyTypeLabel].filter(Boolean).join(", ");

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        {vehicle.coverImage ? (
          <Image
            className={cn(styles.image, isReserved && styles.imageReserved)}
            src={vehicle.coverImage.url}
            alt={imageAlt}
            fill
            sizes={sizes}
            quality={70}
            preload={priority}
            loading={priority ? "eager" : "lazy"}
          />
        ) : (
          <div className={styles.placeholder}>
            <LogoMark size={96} />
          </div>
        )}

        {isReserved || bodyTypeLabel || isReduced ? (
          <div className={styles.tags}>
            {isReserved ? (
              <Pill variant="purple">Reserved</Pill>
            ) : bodyTypeLabel ? (
              <Pill variant="white">{bodyTypeLabel}</Pill>
            ) : null}
            {isReduced ? <Pill variant="grey">Price reduced</Pill> : null}
          </div>
        ) : null}
      </div>

      <div className={styles.body}>
        <h3 className={styles.title}>
          <Link
            className={styles.titleLink}
            href={`/cars/${vehicle.slug}`}
            prefetch={false}
          >
            <span className={styles.titleText}>{title}</span>
          </Link>
        </h3>

        {vehicle.variant ? (
          <p className={styles.variant}>{vehicle.variant}</p>
        ) : null}

        {meta.length > 0 ? (
          <p className={styles.meta}>{meta.join(" · ")}</p>
        ) : null}

        <p className={styles.priceRow}>
          <span className={styles.price}>
            {formatPrice(vehicle.price_kes)}
          </span>
          {isReduced && vehicle.previous_price_kes !== null ? (
            <span className={styles.oldPrice}>
              <span className={styles.srOnly}>Previous price: </span>
              {formatPrice(vehicle.previous_price_kes)}
            </span>
          ) : null}
        </p>
      </div>
    </article>
  );
}
