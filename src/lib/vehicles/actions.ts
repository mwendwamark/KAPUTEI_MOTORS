"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { detectImageType } from "./image-type";
import {
  BODY_TYPES,
  CONDITIONS,
  DRIVE_TYPES,
  FUEL_TYPES,
  MAX_DESCRIPTION_LENGTH,
  MAX_FEATURE_LENGTH,
  MAX_FEATURES,
  MAX_PHOTOS,
  MAX_UPLOAD_PHOTO_BYTES,
  MAX_VEHICLE_YEAR,
  MIN_VEHICLE_YEAR,
  SERVICE_HISTORY,
  TRANSMISSIONS,
} from "./options";
import {
  buildVehicleSlug,
  generateSlugSuffix,
  normaliseMake,
  normaliseModel,
} from "./slug";
import type {
  CreateVehicleResult,
  FinalizeVehicleResult,
  UploadVehicleImageResult,
  VehicleFieldErrors,
} from "./types";

const BUCKET = "vehicle-images";
const GENERAL_ERROR = "We could not save this vehicle. Please try again.";
const INVALID_VEHICLE_ERROR = "Some details are not valid. Please check the form.";
const UPLOAD_ERROR = "We could not upload this photo. Please try again.";
const MAX_SLUG_ATTEMPTS = 6;
const MAX_INTEGER = 2_147_483_647;

function optionValues<const Options extends readonly { value: string }[]>(
  options: Options,
): [Options[number]["value"], ...Options[number]["value"][]] {
  return options.map(({ value }) => value) as [
    Options[number]["value"],
    ...Options[number]["value"][],
  ];
}

function emptyToUndefined(value: unknown): unknown {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }

  return value;
}

function optionalText(max: number, message: string) {
  return z
    .preprocess(
      emptyToUndefined,
      z.string().trim().max(max, message).optional(),
    )
    .transform((value) => value ?? null);
}

function requiredInteger(
  min: number,
  max: number,
  message: string,
) {
  return z.coerce
    .number()
    .int("Enter a whole number.")
    .min(min, message)
    .max(max, message);
}

function optionalInteger(min: number, max: number, message: string) {
  return z
    .preprocess(
      emptyToUndefined,
      z.coerce
        .number()
        .int("Enter a whole number.")
        .min(min, message)
        .max(max, message)
        .optional(),
    )
    .transform((value) => value ?? null);
}

function optionalPositiveInteger(message: string) {
  return z
    .preprocess(
      emptyToUndefined,
      z.coerce.number().int("Enter a whole number.").gt(0, message).optional(),
    )
    .transform((value) => value ?? null);
}

function optionalDecimal(min: number, max: number, message: string) {
  return z
    .preprocess(
      emptyToUndefined,
      z.coerce.number().min(min, message).max(max, message).optional(),
    )
    .transform((value) => value ?? null);
}

function optionalPositiveDecimal(max: number, message: string) {
  return z
    .preprocess(
      emptyToUndefined,
      z.coerce
        .number()
        .gt(0, message)
        .max(max, message)
        .multipleOf(0.1, "Use no more than one decimal place.")
        .optional(),
    )
    .transform((value) => value ?? null);
}

const nextYear = MAX_VEHICLE_YEAR;

const vehicleSchema = z.object({
  make: z
    .string()
    .trim()
    .min(1, "Make is required.")
    .max(60, "Make must be 60 characters or fewer.")
    .transform(normaliseMake),
  model: z
    .string()
    .trim()
    .min(1, "Model is required.")
    .max(80, "Model must be 80 characters or fewer.")
    .transform(normaliseModel),
  variant: optionalText(80, "Variant must be 80 characters or fewer."),
  year: requiredInteger(
    MIN_VEHICLE_YEAR,
    nextYear,
    `Year must be between ${MIN_VEHICLE_YEAR} and ${nextYear}.`,
  ),
  body_type: z
    .preprocess(emptyToUndefined, z.enum(optionValues(BODY_TYPES)).optional())
    .transform((value) => value ?? null),
  condition: z
    .preprocess(emptyToUndefined, z.enum(optionValues(CONDITIONS)).optional())
    .transform((value) => value ?? "locally_used"),
  colour: optionalText(40, "Colour must be 40 characters or fewer."),
  price_kes: requiredInteger(
    1,
    MAX_INTEGER,
    "Price must be a positive whole number.",
  ),
  mileage_km: z
    .preprocess(
      emptyToUndefined,
      z.coerce
        .number()
        .int("Enter a whole number.")
        .min(0, "Mileage cannot be negative.")
        .max(MAX_INTEGER, "Mileage is too high.")
        .optional(),
    )
    .transform((value) => value ?? null),
  transmission: z
    .preprocess(emptyToUndefined, z.enum(optionValues(TRANSMISSIONS)).optional())
    .transform((value) => value ?? "automatic"),
  fuel_type: z
    .preprocess(emptyToUndefined, z.enum(optionValues(FUEL_TYPES)).optional())
    .transform((value) => value ?? "petrol"),
  engine_cc: optionalInteger(
    50,
    20_000,
    "Engine size must be between 50 and 20,000 cc.",
  ),
  power_hp: optionalInteger(1, 2_000, "Power must be between 1 and 2,000 hp."),
  drive: z
    .preprocess(emptyToUndefined, z.enum(optionValues(DRIVE_TYPES)).optional())
    .transform((value) => value ?? null),
  seats: optionalInteger(1, 60, "Seats must be between 1 and 60."),
  doors: optionalInteger(2, 6, "Doors must be between 2 and 6."),
  fuel_economy_kmpl: optionalPositiveDecimal(
    999.9,
    "Fuel economy must be greater than 0 and no more than 999.9 km/l.",
  ),
  battery_kwh: optionalPositiveDecimal(
    9_999.9,
    "Battery size must be greater than 0 and no more than 9,999.9 kWh.",
  ),
  range_km: optionalPositiveInteger("Range must be a positive whole number."),
  rim_size_inch: optionalDecimal(
    10,
    30,
    "Rim size must be between 10 and 30 inches.",
  ),
  tyre_size: optionalText(20, "Tyre size must be 20 characters or fewer."),
  owners: optionalInteger(0, 20, "Owners must be between 0 and 20."),
  service_history: z
    .preprocess(
      emptyToUndefined,
      z.enum(optionValues(SERVICE_HISTORY)).optional(),
    )
    .transform((value) => value ?? null),
  features: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Features cannot be empty.")
        .max(
          MAX_FEATURE_LENGTH,
          `Each feature must be ${MAX_FEATURE_LENGTH} characters or fewer.`,
        ),
    )
    .max(MAX_FEATURES, `Add no more than ${MAX_FEATURES} features.`)
    .default([])
    .transform((values) => {
      const seen = new Set<string>();

      return values.filter((value) => {
        const key = value.toLowerCase();

        if (seen.has(key)) {
          return false;
        }

        seen.add(key);
        return true;
      });
    }),
  description: optionalText(
    MAX_DESCRIPTION_LENGTH,
    `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
  ),
});

const idSchema = z.string().uuid();
const finalStatusSchema = z.enum(["draft", "available"]);

function fieldErrorsFrom(issues: z.ZodIssue[]): VehicleFieldErrors {
  const errors: VehicleFieldErrors = {};

  for (const issue of issues) {
    const key = issue.path[0];

    if (typeof key === "string" && !(key in errors)) {
      errors[key] = issue.message;
    }
  }

  return errors;
}

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");

  if (adminError || isAdmin !== true) {
    return null;
  }

  return supabase;
}

function isUniqueViolation(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "23505" ||
    (typeof error.message === "string" &&
      error.message.toLowerCase().includes("duplicate key"))
  );
}

export async function createVehicle(input: unknown): Promise<CreateVehicleResult> {
  const supabase = await requireAdmin();

  if (!supabase) {
    return { ok: false, fieldErrors: {}, formError: GENERAL_ERROR };
  }

  const parsed = vehicleSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors = fieldErrorsFrom(parsed.error.issues);

    return {
      ok: false,
      fieldErrors,
      formError:
        Object.keys(fieldErrors).length > 0
          ? "Check the highlighted fields and try again."
          : GENERAL_ERROR,
    };
  }

  const vehicle = parsed.data;
  let finalError: { code: string; message: string } | null = null;

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt += 1) {
    const slug = buildVehicleSlug(
      {
        year: vehicle.year,
        make: vehicle.make,
        model: vehicle.model,
        variant: vehicle.variant,
      },
      generateSlugSuffix(),
    );

    const { data, error } = await supabase
      .from("vehicles")
      .insert({
        make: vehicle.make,
        model: vehicle.model,
        variant: vehicle.variant,
        year: vehicle.year,
        body_type: vehicle.body_type,
        condition: vehicle.condition,
        colour: vehicle.colour,
        price_kes: vehicle.price_kes,
        mileage_km: vehicle.mileage_km,
        transmission: vehicle.transmission,
        fuel_type: vehicle.fuel_type,
        engine_cc: vehicle.engine_cc,
        power_hp: vehicle.power_hp,
        drive: vehicle.drive,
        seats: vehicle.seats,
        doors: vehicle.doors,
        fuel_economy_kmpl: vehicle.fuel_economy_kmpl,
        battery_kwh: vehicle.battery_kwh,
        range_km: vehicle.range_km,
        rim_size_inch: vehicle.rim_size_inch,
        tyre_size: vehicle.tyre_size,
        owners: vehicle.owners,
        service_history: vehicle.service_history,
        features: vehicle.features,
        description: vehicle.description,
        status: "draft",
        is_featured: false,
        slug,
      })
      .select("id, slug")
      .single<{ id: string; slug: string }>();

    if (!error && data) {
      revalidatePath("/admin/vehicles");
      revalidatePath("/admin");

      return { ok: true, id: data.id, slug: data.slug };
    }

    if (!error) {
      break;
    }

    finalError = error;

    if (!isUniqueViolation(error) || attempt === MAX_SLUG_ATTEMPTS - 1) {
      break;
    }
  }

  if (finalError) {
    console.error("createVehicle failed", {
      code: finalError.code,
      message: finalError.message,
    });

    return {
      ok: false,
      fieldErrors: {},
      formError:
        finalError.code === "23514" || finalError.code === "23505"
          ? INVALID_VEHICLE_ERROR
          : GENERAL_ERROR,
    };
  }

  return { ok: false, fieldErrors: {}, formError: GENERAL_ERROR };
}

export async function uploadVehicleImage(
  vehicleId: string,
  formData: FormData,
): Promise<UploadVehicleImageResult> {
  const supabase = await requireAdmin();

  if (!supabase) {
    return { ok: false, error: UPLOAD_ERROR };
  }

  const parsedId = idSchema.safeParse(vehicleId);

  if (!parsedId.success) {
    return { ok: false, error: UPLOAD_ERROR };
  }

  const file = formData.get("file");

  if (!file || typeof file === "string") {
    return { ok: false, error: "Choose a photo to upload." };
  }

  if (file.size === 0) {
    return { ok: false, error: "The photo is empty." };
  }

  if (file.size > MAX_UPLOAD_PHOTO_BYTES) {
    return { ok: false, error: "Photos must be 2 MB or smaller." };
  }

  const header = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  const imageType = detectImageType(header);

  if (!imageType) {
    return {
      ok: false,
      error: "Photos must be a JPEG, PNG, WebP or AVIF image.",
    };
  }

  const id = parsedId.data;

  const { data: vehicle, error: vehicleError } = await supabase
    .from("vehicles")
    .select("id, year, make, model")
    .eq("id", id)
    .maybeSingle<{
      id: string;
      year: number;
      make: string;
      model: string;
    }>();

  if (vehicleError || !vehicle) {
    return { ok: false, error: UPLOAD_ERROR };
  }

  const { count, error: countError } = await supabase
    .from("vehicle_images")
    .select("id", { count: "exact", head: true })
    .eq("vehicle_id", id);

  if (countError) {
    return { ok: false, error: UPLOAD_ERROR };
  }

  if ((count ?? 0) >= MAX_PHOTOS) {
    return {
      ok: false,
      error: `A vehicle can have up to ${MAX_PHOTOS} photos.`,
    };
  }

  const position = count ?? 0;
  const storagePath = `${id}/${crypto.randomUUID()}.${imageType.extension}`;
  const bytes = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, bytes, {
      contentType: imageType.mime,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, error: UPLOAD_ERROR };
  }

  const alt = `${vehicle.year} ${vehicle.make} ${vehicle.model} photo ${position + 1}`;
  const isCover = position === 0;

  const { data: inserted, error: insertError } = await supabase
    .from("vehicle_images")
    .insert({
      vehicle_id: id,
      storage_path: storagePath,
      alt,
      position,
      is_cover: isCover,
    })
    .select("storage_path, alt, position, is_cover")
    .single<{
      storage_path: string;
      alt: string;
      position: number;
      is_cover: boolean;
    }>();

  if (insertError || !inserted) {
    await supabase.storage.from(BUCKET).remove([storagePath]);
    return { ok: false, error: UPLOAD_ERROR };
  }

  return { ok: true, image: inserted };
}

export async function finalizeVehicle(
  vehicleId: string,
  status: string,
): Promise<FinalizeVehicleResult> {
  const supabase = await requireAdmin();

  if (!supabase) {
    return { ok: false, error: "We could not update this vehicle." };
  }

  const parsedId = idSchema.safeParse(vehicleId);
  const parsedStatus = finalStatusSchema.safeParse(status);

  if (!parsedId.success || !parsedStatus.success) {
    return { ok: false, error: "We could not update this vehicle." };
  }

  const id = parsedId.data;
  const nextStatus = parsedStatus.data;

  if (nextStatus === "available") {
    const { data: images, error: imagesError } = await supabase
      .from("vehicle_images")
      .select("id, is_cover")
      .eq("vehicle_id", id)
      .returns<Array<{ id: string; is_cover: boolean }>>();

    if (imagesError) {
      return { ok: false, error: "We could not check this vehicle's photos." };
    }

    if (!images || images.length === 0) {
      return {
        ok: false,
        error: "Add at least one photo before publishing this vehicle.",
      };
    }

    if (!images.some((image) => image.is_cover)) {
      return {
        ok: false,
        error: "Choose a cover photo before publishing this vehicle.",
      };
    }
  }

  const updates: {
    status: "draft" | "available";
    published_at?: string;
  } = { status: nextStatus };

  if (nextStatus === "available") {
    updates.published_at = new Date().toISOString();
  }

  const { data: updated, error: updateError } = await supabase
    .from("vehicles")
    .update(updates)
    .eq("id", id)
    .select("id")
    .maybeSingle<{ id: string }>();

  if (updateError || !updated) {
    return { ok: false, error: "We could not update this vehicle." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/vehicles");
  revalidatePath("/");
  revalidatePath("/cars");
  revalidatePath("/cars/[slug]", "page");

  return { ok: true };
}
