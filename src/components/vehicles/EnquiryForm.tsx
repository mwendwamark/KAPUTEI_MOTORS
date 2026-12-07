"use client";

import Link from "next/link";
import {
  useActionState,
  useId,
  useState,
} from "react";
import { AlertCircleIcon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Button from "@/components/Button/Button";
import Field from "@/components/ui/Field/Field";
import Input from "@/components/ui/Field/Input";
import Textarea from "@/components/ui/Field/Textarea";
import {
  submitEnquiry,
  type EnquiryState,
} from "@/lib/enquiries/actions";
import styles from "./EnquiryForm.module.css";

const INITIAL_STATE: EnquiryState = { status: "idle" };

function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}

export default function EnquiryForm({
  vehicleId,
  vehicleTitle,
  sold,
  similarHref,
}: {
  vehicleId: string;
  vehicleTitle: string;
  sold: boolean;
  similarHref: string;
}) {
  const [state, formAction, isPending] = useActionState(
    submitEnquiry,
    INITIAL_STATE,
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [renderedAt] = useState(() => String(Date.now()));
  const [minDate] = useState(() => todayIso());
  const id = useId();
  const consentId = `${id}-consent`;
  const consentErrorId = `${id}-consent-error`;
  const consentError = state.fieldErrors?.consent;

  if (sold) {
    return (
      <section
        className={styles.section}
        id="enquire"
        aria-labelledby="enquire-heading"
      >
        <div className={styles.panel}>
          <p className={styles.eyebrow}>Enquire</p>
          <h2 className={styles.title} id="enquire-heading">
            This car has been sold
          </h2>
          <p className={styles.intro}>
            This vehicle is no longer available, but we may have something
            similar in stock.
          </p>
          <div className={styles.soldAction}>
            <Button href={similarHref} variant="solid" tone="black">
              See similar cars
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={styles.section}
      id="enquire"
      aria-labelledby="enquire-heading"
    >
      <div className={styles.panel}>
        <p className={styles.eyebrow}>Enquire</p>
        <h2 className={styles.title} id="enquire-heading">
          Book a viewing
        </h2>
        <p className={styles.intro}>
          Tell us when you would like to see the {vehicleTitle}. We will
          confirm by phone or WhatsApp.
        </p>

        {state.status === "success" ? (
          <div className={styles.success} role="status">
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              size={24}
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <div>
              <h3 className={styles.successTitle}>Request sent</h3>
              <p className={styles.successText}>
                {name.trim() ? `Thanks, ${name.trim()}. ` : "Thanks. "}
                We have your request for the {vehicleTitle} and will be in
                touch during opening hours.
              </p>
            </div>
          </div>
        ) : (
          <form action={formAction} className={styles.form} noValidate>
            <input type="hidden" name="vehicle_id" value={vehicleId} />
            <input
              type="hidden"
              name="rendered_at"
              value={renderedAt}
              suppressHydrationWarning
            />

            <div className={styles.honeypot} aria-hidden="true">
              <label htmlFor={`${id}-website`}>Website</label>
              <input
                id={`${id}-website`}
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {state.formError ? (
              <p className={styles.formError} role="alert">
                <HugeiconsIcon
                  icon={AlertCircleIcon}
                  size={18}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>{state.formError}</span>
              </p>
            ) : null}

            <div className={styles.row}>
              <Field
                label="Your name"
                name="name"
                error={state.fieldErrors?.name}
                required
              >
                <Input
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={120}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </Field>

              <Field
                label="Phone number"
                name="phone"
                error={state.fieldErrors?.phone}
                hint="Kenyan mobile, for example 0712 345 678."
                required
              >
                <Input
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  required
                />
              </Field>
            </div>

            <Field
              label="Preferred date"
              name="preferred_date"
              error={state.fieldErrors?.preferred_date}
              hint="Optional. Choose today or a future date."
            >
              <Input
                name="preferred_date"
                type="date"
                min={minDate}
                value={preferredDate}
                onChange={(event) => setPreferredDate(event.target.value)}
                suppressHydrationWarning
              />
            </Field>

            <Field
              label="Message"
              name="message"
              error={state.fieldErrors?.message}
              hint={`Optional. ${message.length}/500 characters.`}
            >
              <Textarea
                name="message"
                rows={5}
                maxLength={500}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Anything we should know?"
              />
            </Field>

            <div className={styles.consentRow}>
              <input
                className={styles.checkbox}
                id={consentId}
                name="consent"
                type="checkbox"
                value="true"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                aria-invalid={consentError ? true : undefined}
                aria-describedby={consentError ? consentErrorId : undefined}
              />
              <label className={styles.consentLabel} htmlFor={consentId}>
                I agree to be contacted about this car. See our{" "}
                <Link className={styles.privacyLink} href="/privacy">
                  privacy notice
                </Link>
                .
              </label>
            </div>

            {consentError ? (
              <p className={styles.consentError} id={consentErrorId} role="alert">
                <HugeiconsIcon
                  icon={AlertCircleIcon}
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>{consentError}</span>
              </p>
            ) : null}

            <div className={styles.submitRow}>
              <Button
                type="submit"
                variant="solid"
                tone="black"
                disabled={isPending}
              >
                {isPending ? "Sending..." : "Send request"}
              </Button>
              <p className={styles.note}>
                We usually reply during opening hours.
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
