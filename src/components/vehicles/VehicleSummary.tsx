import {
  Calendar01Icon,
  Call02Icon,
  Clock01Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Pill from "@/components/Pill/Pill";
import type {
  PublicVehicleDetail,
  SiteSettings,
} from "@/lib/public/vehicles";
import styles from "./VehicleSummary.module.css";

const priceFormatter = new Intl.NumberFormat("en-KE", {
  maximumFractionDigits: 0,
});

function formatPrice(value: number) {
  return `KES ${priceFormatter.format(value)}`;
}

function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim();

  return trimmed ? trimmed : null;
}

function phoneHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");

  return `tel:${cleaned}`;
}

function whatsappHref(whatsapp: string, message: string): string {
  let digits = whatsapp.replace(/\D/g, "");

  if (digits.startsWith("0") && digits.length === 10) {
    digits = `254${digits.slice(1)}`;
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export default function VehicleSummary({
  vehicle,
  settings,
  similarHref,
}: {
  vehicle: PublicVehicleDetail;
  settings: SiteSettings | null;
  similarHref: string;
}) {
  const title = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  const isSold = vehicle.status === "sold";
  const isReserved = vehicle.status === "reserved";
  const phone = clean(settings?.phone);
  const whatsapp = clean(settings?.whatsapp);
  const hours = clean(settings?.hours);
  const isReduced =
    vehicle.previous_price_kes !== null &&
    vehicle.previous_price_kes > vehicle.price_kes;
  const whatsappMessage = `Hello Kaputei Motors, I am interested in the ${title}${
    vehicle.variant ? ` ${vehicle.variant}` : ""
  }.`;
  const primaryHref = isSold ? similarHref : "#enquire";
  const primaryLabel = isSold ? "See similar cars" : "Book a viewing";

  return (
    <>
      <aside className={styles.summary} aria-label="Vehicle summary">
        <div className={styles.statusRow}>
          <Pill
            variant={isSold ? "black" : isReserved ? "grey" : "purple"}
          >
            {isSold ? "Sold" : isReserved ? "Reserved" : "Available"}
          </Pill>
          {isReduced ? <Pill variant="grey">Price reduced</Pill> : null}
        </div>

        <h1 className={styles.title}>{title}</h1>

        {vehicle.variant ? (
          <p className={styles.variant}>{vehicle.variant}</p>
        ) : null}

        <div className={styles.priceRow}>
          <p className={styles.price}>{formatPrice(vehicle.price_kes)}</p>
          {isReduced && vehicle.previous_price_kes !== null ? (
            <p className={styles.oldPrice}>
              <span className={styles.srOnly}>Previous price: </span>
              {formatPrice(vehicle.previous_price_kes)}
            </p>
          ) : null}
        </div>

        {isSold ? (
          <p className={styles.soldMessage}>
            This car has been sold. We may have something similar in stock.
          </p>
        ) : null}

        <div className={styles.actions}>
          <a
            className={styles.primaryAction}
            href={primaryHref}
          >
            <HugeiconsIcon
              icon={Calendar01Icon}
              size={18}
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <span>{primaryLabel}</span>
          </a>

          {!isSold && phone ? (
            <a
              className={styles.secondaryAction}
              href={phoneHref(phone)}
              data-track-event="call_click"
            >
              <HugeiconsIcon
                icon={Call02Icon}
                size={18}
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span>Call us</span>
            </a>
          ) : null}

          {!isSold && whatsapp ? (
            <a
              className={styles.secondaryAction}
              href={whatsappHref(whatsapp, whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              data-track-event="whatsapp_click"
            >
              <HugeiconsIcon
                icon={WhatsappIcon}
                size={18}
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span>WhatsApp</span>
            </a>
          ) : null}
        </div>

        {hours ? (
          <p className={styles.hours}>
            <HugeiconsIcon
              icon={Clock01Icon}
              size={18}
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <span>{hours}</span>
          </p>
        ) : null}
      </aside>

      <div className={styles.mobileBar} aria-label="Quick actions">
        <a className={styles.mobilePrimary} href={primaryHref}>
          {primaryLabel}
        </a>

        {!isSold && phone ? (
          <a
            className={styles.mobileSecondary}
            href={phoneHref(phone)}
            data-track-event="call_click"
          >
            <HugeiconsIcon
              icon={Call02Icon}
              size={16}
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <span>Call</span>
          </a>
        ) : null}

        {!isSold && whatsapp ? (
          <a
            className={styles.mobileSecondary}
            href={whatsappHref(whatsapp, whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            data-track-event="whatsapp_click"
          >
            <HugeiconsIcon
              icon={WhatsappIcon}
              size={16}
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <span>WhatsApp</span>
          </a>
        ) : null}
      </div>
    </>
  );
}
