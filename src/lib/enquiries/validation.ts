import { z } from "zod";

export type EnquiryFieldErrors = Partial<
  Record<
    "vehicle_id" | "name" | "phone" | "preferred_date" | "message" | "consent",
    string
  >
>;

export type ValidatedEnquiry = {
  vehicleId: string;
  name: string;
  phone: string;
  preferredDate: string | null;
  message: string | null;
};

export type EnquiryValidationResult =
  | { ok: true; data: ValidatedEnquiry }
  | { ok: false; fieldErrors: EnquiryFieldErrors };

function todayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function normaliseKenyanPhone(raw: string): string | null {
  const compact = raw.trim().replace(/[\s().-]+/g, "");

  if (!/^\+?\d{9,15}$/.test(compact)) {
    return null;
  }

  const digits = compact.replace(/\D/g, "");
  let local = digits;

  if (digits.startsWith("254")) {
    local = digits.slice(3);
  } else if (digits.startsWith("0")) {
    local = digits.slice(1);
  }

  if (!/^[17]\d{8}$/.test(local)) {
    return null;
  }

  return `+254${local}`;
}

const optionalText = (max: number, message: string) =>
  z
    .preprocess(
      (value) =>
        typeof value === "string" && value.trim() === "" ? undefined : value,
      z.string().trim().max(max, message).optional(),
    )
    .transform((value) => value ?? null);

const phoneSchema = z
  .string()
  .trim()
  .min(1, "Phone number is required.")
  .transform((value) => normaliseKenyanPhone(value) ?? "")
  .pipe(
    z
      .string()
      .regex(
        /^\+254[17]\d{8}$/,
        "Enter a Kenyan mobile number, for example 0712 345 678.",
      ),
  );

const dateSchema = z
  .preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.")
      .refine((value) => {
        const date = new Date(`${value}T00:00:00Z`);

        return (
          !Number.isNaN(date.getTime()) &&
          date.toISOString().slice(0, 10) === value
        );
      }, "Enter a valid date.")
      .refine((value) => value >= todayIso(), "Choose today or a future date.")
      .optional(),
  )
  .transform((value) => value ?? null);

const enquirySchema = z.object({
  vehicle_id: z.uuid("We could not identify this vehicle."),
  name: z
    .string()
    .trim()
    .min(2, "Enter your name.")
    .max(120, "Name must be 120 characters or fewer."),
  phone: phoneSchema,
  preferred_date: dateSchema,
  message: optionalText(500, "Message must be 500 characters or fewer."),
  consent: z.preprocess(
    (value) => value === true || value === "true" || value === "on",
    z.literal(true, {
      error: "Please agree to be contacted about this car.",
    }),
  ),
});

export function validateEnquiryInput(input: {
  vehicle_id: unknown;
  name: unknown;
  phone: unknown;
  preferred_date: unknown;
  message: unknown;
  consent: unknown;
}): EnquiryValidationResult {
  const parsed = enquirySchema.safeParse(input);

  if (parsed.success) {
    return {
      ok: true,
      data: {
        vehicleId: parsed.data.vehicle_id,
        name: parsed.data.name,
        phone: parsed.data.phone,
        preferredDate: parsed.data.preferred_date,
        message: parsed.data.message,
      },
    };
  }

  const fieldErrors: EnquiryFieldErrors = {};

  for (const issue of parsed.error.issues) {
    const key = issue.path[0];

    if (typeof key === "string" && !(key in fieldErrors)) {
      fieldErrors[key as keyof EnquiryFieldErrors] = issue.message;
    }
  }

  return { ok: false, fieldErrors };
}
