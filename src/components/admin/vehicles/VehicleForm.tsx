"use client";

import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Button from "@/components/Button/Button";
import Panel from "@/components/admin/Panel";
import Field from "@/components/ui/Field/Field";
import Input from "@/components/ui/Field/Input";
import Select from "@/components/ui/Field/Select";
import Textarea from "@/components/ui/Field/Textarea";
import { compressVehiclePhoto } from "@/lib/vehicles/compress-image";
import {
  BODY_TYPES,
  COMMON_MAKES,
  CONDITIONS,
  DOOR_OPTIONS,
  DRIVE_TYPES,
  FUEL_TYPES,
  MAX_DESCRIPTION_LENGTH,
  MAX_ORIGINAL_PHOTO_BYTES,
  MAX_PHOTOS,
  MIN_VEHICLE_YEAR,
  SERVICE_HISTORY,
  TRANSMISSIONS,
  maxVehicleYear,
} from "@/lib/vehicles/options";
import {
  createVehicle,
  finalizeVehicle,
  uploadVehicleImage,
  updateVehicle,
} from "@/lib/vehicles/actions";
import type {
  UploadVehicleImageResult,
  VehicleFieldErrors,
  VehicleFormInput,
  PhotoItem,
} from "@/lib/vehicles/types";
import FeaturesField from "./FeaturesField";
import PhotoUploader from "./PhotoUploader";
import styles from "./AddVehicleForm.module.css";

const FIELD_ORDER = [
  "make",
  "model",
  "year",
  "price_kes",
  "doors",
  "features",
  "photos",
];

const priceFormatter = new Intl.NumberFormat("en-KE", {
  maximumFractionDigits: 0,
});

function valueFrom(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function optionalValueFrom(
  formData: FormData,
  name: string,
): string | undefined {
  const value = valueFrom(formData, name);
  return value.length > 0 ? value : undefined;
}

function buildInput(
  formData: FormData,
  price: string,
  features: string[],
  description: string,
): VehicleFormInput {
  return {
    make: valueFrom(formData, "make"),
    model: valueFrom(formData, "model"),
    variant: optionalValueFrom(formData, "variant"),
    year: valueFrom(formData, "year"),
    body_type: optionalValueFrom(formData, "body_type"),
    condition: optionalValueFrom(formData, "condition"),
    colour: optionalValueFrom(formData, "colour"),
    price_kes: price || valueFrom(formData, "price_kes"),
    mileage_km: optionalValueFrom(formData, "mileage_km"),
    transmission: optionalValueFrom(formData, "transmission"),
    fuel_type: optionalValueFrom(formData, "fuel_type"),
    engine_cc: optionalValueFrom(formData, "engine_cc"),
    power_hp: optionalValueFrom(formData, "power_hp"),
    drive: optionalValueFrom(formData, "drive"),
    seats: optionalValueFrom(formData, "seats"),
    doors: optionalValueFrom(formData, "doors"),
    fuel_economy_kmpl: optionalValueFrom(formData, "fuel_economy_kmpl"),
    battery_kwh: optionalValueFrom(formData, "battery_kwh"),
    range_km: optionalValueFrom(formData, "range_km"),
    rim_size_inch: optionalValueFrom(formData, "rim_size_inch"),
    tyre_size: optionalValueFrom(formData, "tyre_size"),
    owners: optionalValueFrom(formData, "owners"),
    service_history: optionalValueFrom(formData, "service_history"),
    features,
    description,
  };
}

function validateClient(
  input: VehicleFormInput,
  intent: "draft" | "available",
  photos: PhotoItem[],
): VehicleFieldErrors {
  const errors: VehicleFieldErrors = {};
  const nextYear = maxVehicleYear();

  if (!input.make) {
    errors.make = "Make is required.";
  }

  if (!input.model) {
    errors.model = "Model is required.";
  }

  const year = Number(input.year);

  if (
    !input.year ||
    !Number.isInteger(year) ||
    year < MIN_VEHICLE_YEAR ||
    year > nextYear
  ) {
    errors.year = `Year must be between ${MIN_VEHICLE_YEAR} and ${nextYear}.`;
  }

  const price = Number(input.price_kes);

  if (
    !input.price_kes ||
    !Number.isInteger(price) ||
    price < 1 ||
    price > 2_147_483_647
  ) {
    errors.price_kes = "Enter a price in whole Kenyan shillings.";
  }

  if (intent === "available" && photos.length === 0) {
    errors.photos = "Add at least one photo before publishing.";
  }

  if (input.doors) {
    const doors = Number(input.doors);

    if (!Number.isInteger(doors) || doors < 2 || doors > 6) {
      errors.doors = "Doors must be between 2 and 6.";
    }
  }

  return errors;
}

function firstErrorField(errors: VehicleFieldErrors): string | null {
  for (const field of FIELD_ORDER) {
    if (errors[field]) {
      return field;
    }
  }

  return Object.keys(errors)[0] ?? null;
}

type VehicleFormMode = "create" | "edit";

type ScalarFormField = keyof Omit<VehicleFormInput, "features">;

function initialText(
  initialValues: Partial<VehicleFormInput>,
  field: ScalarFormField,
): string {
  return initialValues[field] ?? "";
}

type VehicleFormProps = {
  mode: VehicleFormMode;
  initialValues?: Partial<VehicleFormInput>;
  initialFeatures?: string[];
  initialDescription?: string;
  vehicleId?: string;
  onSave?: (success: boolean) => void;
};

export default function VehicleForm({
  mode,
  initialValues = {},
  initialFeatures = [],
  initialDescription = "",
  vehicleId,
  onSave,
}: VehicleFormProps) {
  const isEdit = mode === "edit";
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const photosRef = useRef<PhotoItem[]>([]);
  const createdIdRef = useRef<string | null>(vehicleId ?? null);
  const intentRef = useRef<"draft" | "available">("draft");

  const [price, setPrice] = useState(initialValues.price_kes ?? "");
  const [fuelType, setFuelType] = useState<string>(
    isEdit ? initialValues.fuel_type ?? "" : "petrol",
  );
  const [description, setDescription] = useState(initialDescription);
  const [features, setFeatures] = useState<string[]>(initialFeatures);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [photoNotice, setPhotoNotice] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<VehicleFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(vehicleId ?? null);

  const currentYear = new Date().getFullYear();
  const nextYear = maxVehicleYear();
  const isElectric = fuelType === "electric";
  const isPlugIn = fuelType === "plug_in_hybrid";
  const showBattery = isElectric || isPlugIn;
  const pricePreview =
    price.length > 0
      ? `KES ${priceFormatter.format(Number(price))}`
      : "KES 0";

  const markDirty = () => setIsDirty(true);

  const replacePhotos = (next: PhotoItem[]) => {
    photosRef.current = next;
    setPhotos(next);
    markDirty();
  };

  const updatePhoto = (id: string, patch: Partial<PhotoItem>) => {
    replacePhotos(
      photosRef.current.map((photo) =>
        photo.id === id ? { ...photo, ...patch } : photo,
      ),
    );
  };

  const focusField = (field: string) => {
    requestAnimationFrame(() => {
      if (field === "photos") {
        document.getElementById("vehicle-photos")?.focus();
        return;
      }

      if (field === "features") {
        document.getElementById("features-group")?.focus();
        return;
      }

      const element = formRef.current?.elements.namedItem(field);

      if (element instanceof HTMLElement) {
        element.focus();
      }
    });
  };

  const showErrors = (errors: VehicleFieldErrors) => {
    setFieldErrors(errors);
    const first = firstErrorField(errors);

    if (first) {
      focusField(first);
    }
  };

  const handleFiles = async (files: File[]) => {
    if (files.length === 0 || isSubmitting || isPreparing) {
      return;
    }

    const remaining = MAX_PHOTOS - photosRef.current.length;

    if (remaining <= 0) {
      setPhotoNotice(`You can add up to ${MAX_PHOTOS} photos.`);
      return;
    }

    const chosen = files.slice(0, remaining);
    const messages: string[] = [];

    if (files.length > remaining) {
      messages.push(
        `You can add up to ${MAX_PHOTOS} photos. Only the first ${remaining} were added.`,
      );
    }

    setIsPreparing(true);
    setPhotoNotice(null);

    for (const file of chosen) {
      if (file.type && !file.type.startsWith("image/")) {
        messages.push(`${file.name} is not an image, so it was skipped.`);
        continue;
      }

      if (file.size > MAX_ORIGINAL_PHOTO_BYTES) {
        messages.push(`${file.name} is over 25 MB, so it was skipped.`);
        continue;
      }

      try {
        const compressed = await compressVehiclePhoto(file);
        const previewUrl = URL.createObjectURL(compressed.blob);

        replacePhotos([
          ...photosRef.current,
          {
            id: crypto.randomUUID(),
            previewUrl,
            fileName: file.name,
            blob: compressed.blob,
            status: "queued",
            error: null,
          },
        ]);
      } catch (error) {
        messages.push(
          `${file.name}: ${
            error instanceof Error
              ? error.message
              : "the photo could not be prepared."
          }`,
        );
      }
    }

    setIsPreparing(false);
    setPhotoNotice(messages.length > 0 ? messages.join(" ") : null);
  };

  const removePhoto = (id: string) => {
    if (createdIdRef.current) {
      return;
    }

    const photo = photosRef.current.find((item) => item.id === id);

    if (photo) {
      URL.revokeObjectURL(photo.previewUrl);
    }

    replacePhotos(photosRef.current.filter((item) => item.id !== id));
  };

  const makeCover = (id: string) => {
    if (createdIdRef.current) {
      return;
    }

    const index = photosRef.current.findIndex((item) => item.id === id);

    if (index <= 0) {
      return;
    }

    const next = [...photosRef.current];
    const [photo] = next.splice(index, 1);
    next.unshift(photo);
    replacePhotos(next);
  };

  const movePhoto = (id: string, direction: -1 | 1) => {
    if (createdIdRef.current) {
      return;
    }

    const index = photosRef.current.findIndex((item) => item.id === id);
    const target = index + direction;

    if (index < 0 || target < 0 || target >= photosRef.current.length) {
      return;
    }

    const next = [...photosRef.current];
    [next[index], next[target]] = [next[target], next[index]];
    replacePhotos(next);
  };

  const uploadOne = async (
    vehicleId_: string,
    photo: PhotoItem,
  ): Promise<UploadVehicleImageResult> => {
    const formData = new FormData();
    formData.append("file", photo.blob, photo.fileName);

    try {
      return await uploadVehicleImage(vehicleId_, formData);
    } catch {
      return {
        ok: false,
        error: "We could not reach the server. Check your connection.",
      };
    }
  };

  const finish = async (vehicleId_: string, intent: "draft" | "available") => {
    const result = await finalizeVehicle(vehicleId_, intent);

    if (!result.ok) {
      setFormError(result.error);
      setUploadMessage("");
      return;
    }

    setUploadMessage("Vehicle saved. Redirecting to vehicles...");
    router.push("/admin/vehicles");
    router.refresh();
  };

  const uploadAndFinish = async (
    vehicleId_: string,
    intent: "draft" | "available",
  ) => {
    const total = photosRef.current.length;

    if (total === 0) {
      await finish(vehicleId_, intent);
      return;
    }

    let failed = 0;

    for (let index = 0; index < photosRef.current.length; index += 1) {
      const photo = photosRef.current[index];

      if (photo.status === "done") {
        continue;
      }

      const doneCount = photosRef.current.filter(
        (item) => item.status === "done",
      ).length;

      setUploadMessage(`Uploading photo ${doneCount + 1} of ${total}...`);
      updatePhoto(photo.id, { status: "uploading", error: null });

      const result = await uploadOne(vehicleId_, photo);

      if (result.ok) {
        updatePhoto(photo.id, { status: "done", error: null });
      } else {
        failed += 1;
        updatePhoto(photo.id, {
          status: "failed",
          error: result.error,
        });
      }
    }

    if (failed > 0) {
      const label = failed === 1 ? "photo" : "photos";
      setUploadMessage(
        `Vehicle saved as a draft. ${failed} ${label} failed.`,
      );
      await finalizeVehicle(vehicleId_, "draft");
      return;
    }

    await finish(vehicleId_, intent);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting || isPreparing) {
      return;
    }

    const submitter = (event.nativeEvent as SubmitEvent).submitter as
      | HTMLButtonElement
      | null;
    const intent =
      submitter?.value === "available" ? "available" : "draft";
    intentRef.current = intent;

    const formData = new FormData(event.currentTarget);
    const input = buildInput(formData, price, features, description);

    const errors = validateClient(
      input,
      isEdit ? "draft" : intent,
      photosRef.current,
    );

    if (Object.keys(errors).length > 0) {
      setFormError("Check the highlighted fields and try again.");
      showErrors(errors);
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setUploadMessage("");
    setIsSubmitting(true);

    try {
      let vehicleId_ = createdIdRef.current;

      if (!vehicleId_) {
        const created = await createVehicle(input);

        if (!created.ok) {
          setFormError(created.formError);
          showErrors(created.fieldErrors);
          return;
        }

        vehicleId_ = created.id;
        createdIdRef.current = vehicleId_;
        setCreatedId(vehicleId_);
      } else {
        const updated = await updateVehicle(vehicleId_, input);

        if (!updated.ok) {
          setFormError(updated.formError);
          showErrors(updated.fieldErrors);
          return;
        }
      }

      setIsDirty(false);
      if (mode === "create") {
        await uploadAndFinish(vehicleId_, intent);
      } else {
        setUploadMessage("Changes saved.");
        setFormError(null);
        onSave?.(true);
        router.refresh();
      }
    } catch {
      setFormError("Something went wrong. Your draft was kept. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const retryPhoto = async (id: string) => {
    const vehicleId_ = createdIdRef.current;
    const photo = photosRef.current.find((item) => item.id === id);

    if (!vehicleId_ || !photo || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    setUploadMessage("Retrying photo...");
    updatePhoto(id, { status: "uploading", error: null });

    try {
      const result = await uploadOne(vehicleId_, photo);

      if (!result.ok) {
        updatePhoto(id, { status: "failed", error: result.error });
        const failed = photosRef.current.filter(
          (item) => item.status === "failed",
        ).length;
        setUploadMessage(
          `Vehicle saved as a draft. ${failed} ${
            failed === 1 ? "photo" : "photos"
          } failed.`,
        );
        return;
      }

      updatePhoto(id, { status: "done", error: null });
      const remaining = photosRef.current.filter(
        (item) => item.status !== "done",
      ).length;

      if (remaining === 0) {
        await finish(vehicleId_, intentRef.current);
      } else {
        setUploadMessage(
          `${remaining} ${
            remaining === 1 ? "photo" : "photos"
          } still need uploading.`,
        );
      }
    } catch {
      updatePhoto(id, {
        status: "failed",
        error: "We could not reach the server. Check your connection.",
      });
      setUploadMessage("Vehicle saved as a draft. 1 photo failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const doneCount = photos.filter((photo) => photo.status === "done").length;
  const progressText =
    uploadMessage ||
    (photos.length > 0
      ? `${doneCount} of ${photos.length} ${
          photos.length === 1 ? "photo" : "photos"
        } uploaded.`
      : "");

  useEffect(() => {
    const root = document.documentElement;
    const bar = actionsRef.current;
    const previousBehavior = root.style.scrollBehavior;
    const previousPadding = root.style.scrollPaddingBottom;

    const applyPadding = () => {
      root.style.scrollPaddingBottom = `${(bar?.offsetHeight ?? 0) + 24}px`;
    };

    root.style.scrollBehavior = "auto";
    applyPadding();

    const observer =
      typeof ResizeObserver === "undefined" || !bar
        ? null
        : new ResizeObserver(applyPadding);
    observer?.observe(bar as HTMLElement);

    return () => {
      observer?.disconnect();
      root.style.scrollBehavior = previousBehavior;
      root.style.scrollPaddingBottom = previousPadding;
    };
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (isDirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const keepFocusedFieldAboveBar = (event: FocusEvent<HTMLFormElement>) => {
    const target = event.target;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    requestAnimationFrame(() => {
      const bar = actionsRef.current;

      if (!bar) {
        return;
      }

      const targetRect = target.getBoundingClientRect();
      const barRect = bar.getBoundingClientRect();
      const covered =
        targetRect.bottom > barRect.top && targetRect.top < barRect.bottom;

      if (covered) {
        target.scrollIntoView({ block: "center", behavior: "auto" });
      }
    });
  };

  const editText = (field: ScalarFormField) =>
    initialText(initialValues, field);

  return (
    <form
      ref={formRef}
      className={styles.form}
      onSubmit={handleSubmit}
      onChange={markDirty}
      onInput={markDirty}
      onFocusCapture={keepFocusedFieldAboveBar}
      noValidate
      aria-busy={isSubmitting}
    >
      {formError ? (
        <p className={styles.formError} role="alert">
          <HugeiconsIcon
            icon={AlertCircleIcon}
            size={18}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>{formError}</span>
        </p>
      ) : null}

      {createdId && mode === "create" ? (
        <p className={styles.savedNote} role="status">
          This vehicle is saved as a draft. Submit again to retry any photos
          that failed.
        </p>
      ) : null}

      <Panel title="Basics">
        <div className={styles.grid}>
          <Field
            label="Make"
            name="make"
            required
            error={fieldErrors.make}
            hint="Start typing to pick a common make."
          >
            <Input
              name="make"
              list="vehicle-makes"
              autoComplete="off"
              maxLength={60}
              defaultValue={editText("make")}
              required
            />
          </Field>

          <Field
            label="Model"
            name="model"
            required
            error={fieldErrors.model}
          >
            <Input
              name="model"
              autoComplete="off"
              maxLength={80}
              defaultValue={editText("model")}
              required
            />
          </Field>

          <Field
            label="Variant"
            name="variant"
            error={fieldErrors.variant}
            hint="Optional, for example VX or GX."
          >
            <Input
              name="variant"
              autoComplete="off"
              maxLength={80}
              defaultValue={editText("variant")}
            />
          </Field>

          <Field
            label="Year"
            name="year"
            required
            error={fieldErrors.year}
            hint={`${MIN_VEHICLE_YEAR} to ${nextYear}.`}
          >
            <Input
              name="year"
              type="number"
              inputMode="numeric"
              min={MIN_VEHICLE_YEAR}
              max={nextYear}
              defaultValue={isEdit ? editText("year") : String(currentYear)}
              required
            />
          </Field>

          <Field
            label="Body type"
            name="body_type"
            error={fieldErrors.body_type}
          >
            <Select name="body_type" defaultValue={editText("body_type")}>
              <option value="">Select body type</option>
              {BODY_TYPES.map((bodyType) => (
                <option key={bodyType.value} value={bodyType.value}>
                  {bodyType.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Condition"
            name="condition"
            error={fieldErrors.condition}
          >
            <Select
              name="condition"
              defaultValue={isEdit ? editText("condition") : "locally_used"}
            >
              {isEdit && !editText("condition") ? (
                <option value="">Select condition</option>
              ) : null}
              {CONDITIONS.map((condition) => (
                <option key={condition.value} value={condition.value}>
                  {condition.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Colour"
            name="colour"
            error={fieldErrors.colour}
            className={styles.full}
          >
            <Input
              name="colour"
              autoComplete="off"
              maxLength={40}
              defaultValue={editText("colour")}
            />
          </Field>
        </div>

        <datalist id="vehicle-makes">
          {COMMON_MAKES.map((make) => (
            <option key={make} value={make} />
          ))}
        </datalist>
      </Panel>

      <Panel title="Price">
        <Field
          label="Price (KES)"
          name="price_kes"
          required
          error={fieldErrors.price_kes}
          hint="Whole Kenyan shillings, digits only."
        >
          <div className={styles.priceWrap}>
            <span className={styles.pricePrefix} aria-hidden="true">
              KES
            </span>
            <Input
              className={styles.priceInput}
              name="price_kes"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={10}
              placeholder="2,450,000"
              value={price}
              onChange={(event) => {
                setPrice(event.target.value.replace(/\D/g, "").slice(0, 10));
                markDirty();
              }}
              required
            />
          </div>
        </Field>
        <p className={styles.pricePreview} aria-live="polite">
          {pricePreview}
        </p>
      </Panel>

      <Panel title="Specs">
        <div className={styles.grid}>
          <Field
            label="Mileage (km)"
            name="mileage_km"
            error={fieldErrors.mileage_km}
          >
            <Input
              name="mileage_km"
              type="number"
              inputMode="numeric"
              min={0}
              max={2147483647}
              step={1}
              defaultValue={editText("mileage_km")}
            />
          </Field>

          <Field
            label="Transmission"
            name="transmission"
            error={fieldErrors.transmission}
          >
            <Select
              name="transmission"
              defaultValue={isEdit ? editText("transmission") : "automatic"}
            >
              {isEdit && !editText("transmission") ? (
                <option value="">Select transmission</option>
              ) : null}
              {TRANSMISSIONS.map((transmission) => (
                <option key={transmission.value} value={transmission.value}>
                  {transmission.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Fuel type"
            name="fuel_type"
            error={fieldErrors.fuel_type}
          >
            <Select
              name="fuel_type"
              value={fuelType}
              onChange={(event) => {
                setFuelType(event.target.value);
                markDirty();
              }}
            >
              {isEdit && !fuelType ? (
                <option value="">Select fuel type</option>
              ) : null}
              {FUEL_TYPES.map((fuel) => (
                <option key={fuel.value} value={fuel.value}>
                  {fuel.label}
                </option>
              ))}
            </Select>
          </Field>

          {!isElectric ? (
            <Field
              label="Engine size (cc)"
              name="engine_cc"
              error={fieldErrors.engine_cc}
            >
              <Input
                name="engine_cc"
                type="number"
                inputMode="numeric"
                min={50}
                max={20000}
                step={1}
                defaultValue={editText("engine_cc")}
              />
            </Field>
          ) : null}

          <Field label="Power (hp)" name="power_hp" error={fieldErrors.power_hp}>
            <Input
              name="power_hp"
              type="number"
              inputMode="numeric"
              min={1}
              max={2000}
              step={1}
              defaultValue={editText("power_hp")}
            />
          </Field>

          <Field label="Drive" name="drive" error={fieldErrors.drive}>
            <Select name="drive" defaultValue={editText("drive")}>
              <option value="">Select drive</option>
              {DRIVE_TYPES.map((drive) => (
                <option key={drive.value} value={drive.value}>
                  {drive.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Seats" name="seats" error={fieldErrors.seats}>
            <Input
              name="seats"
              type="number"
              inputMode="numeric"
              min={1}
              max={60}
              step={1}
              defaultValue={editText("seats")}
            />
          </Field>

          <Field label="Doors" name="doors" error={fieldErrors.doors}>
            <Select name="doors" defaultValue={editText("doors")}>
              <option value="">Select doors</option>
              {DOOR_OPTIONS.map((doors) => (
                <option key={doors} value={doors}>
                  {doors}
                </option>
              ))}
            </Select>
          </Field>

          {!isElectric ? (
            <Field
              label="Fuel economy (km per litre)"
              name="fuel_economy_kmpl"
              error={fieldErrors.fuel_economy_kmpl}
            >
              <Input
                name="fuel_economy_kmpl"
                type="number"
                inputMode="decimal"
                min={0.1}
                max={999.9}
                step={0.1}
                defaultValue={editText("fuel_economy_kmpl")}
              />
            </Field>
          ) : null}

          {showBattery ? (
            <>
              <Field
                label="Battery (kWh)"
                name="battery_kwh"
                error={fieldErrors.battery_kwh}
              >
                <Input
                  name="battery_kwh"
                  type="number"
                  inputMode="decimal"
                  min={0.1}
                  max={9999.9}
                  step={0.1}
                  defaultValue={editText("battery_kwh")}
                />
              </Field>

              <Field
                label="Range (km)"
                name="range_km"
                error={fieldErrors.range_km}
              >
                <Input
                  name="range_km"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  defaultValue={editText("range_km")}
                />
              </Field>
            </>
          ) : null}
        </div>
      </Panel>

      <Panel title="Details">
        <div className={styles.grid}>
          <Field
            label="Rim size (inches)"
            name="rim_size_inch"
            error={fieldErrors.rim_size_inch}
          >
            <Input
              name="rim_size_inch"
              type="number"
              inputMode="numeric"
              min={10}
              max={30}
              step={1}
              defaultValue={editText("rim_size_inch")}
            />
          </Field>

          <Field
            label="Tyre size"
            name="tyre_size"
            error={fieldErrors.tyre_size}
            hint="For example 265/65 R17."
          >
            <Input
              name="tyre_size"
              autoComplete="off"
              maxLength={20}
              defaultValue={editText("tyre_size")}
            />
          </Field>

          <Field
            label="Number of owners"
            name="owners"
            error={fieldErrors.owners}
          >
            <Input
              name="owners"
              type="number"
              inputMode="numeric"
              min={0}
              max={20}
              step={1}
              defaultValue={editText("owners")}
            />
          </Field>

          <Field
            label="Service history"
            name="service_history"
            error={fieldErrors.service_history}
          >
            <Select
              name="service_history"
              defaultValue={isEdit ? editText("service_history") : "unknown"}
            >
              {isEdit && !editText("service_history") ? (
                <option value="">Select service history</option>
              ) : null}
              {SERVICE_HISTORY.map((history) => (
                <option key={history.value} value={history.value}>
                  {history.label}
                </option>
              ))}
            </Select>
          </Field>

          <FeaturesField
            features={features}
            onChange={(next) => {
              setFeatures(next);
              markDirty();
            }}
            error={fieldErrors.features}
            disabled={isSubmitting}
          />

          <div className={styles.full}>
            <Field
              label="Description"
              name="description"
              error={fieldErrors.description}
              hint={`Up to ${MAX_DESCRIPTION_LENGTH} characters.`}
            >
              <Textarea
                name="description"
                rows={6}
                maxLength={MAX_DESCRIPTION_LENGTH}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  markDirty();
                }}
              />
            </Field>
            <p className={styles.counter} aria-live="polite">
              {description.length} / {MAX_DESCRIPTION_LENGTH}
            </p>
          </div>
        </div>
      </Panel>

      {!isEdit ? (
        <Panel title="Photos">
          <PhotoUploader
            photos={photos}
            busy={isSubmitting}
            locked={Boolean(createdId)}
            isPreparing={isPreparing}
            notice={photoNotice}
            onFiles={handleFiles}
            onRemove={removePhoto}
            onMakeCover={makeCover}
            onMoveEarlier={(id) => movePhoto(id, -1)}
            onMoveLater={(id) => movePhoto(id, 1)}
            onRetry={retryPhoto}
          />
          <p className={styles.progress} role="status" aria-live="polite">
            {progressText}
          </p>
        </Panel>
      ) : null}

      <div
        className={styles.actions}
        data-vehicle-actions
        ref={actionsRef}
      >
        <div className={styles.actionButtons}>
          {isEdit ? (
            <>
              {isDirty ? (
                <p
                  className={styles.unsavedLabel}
                  role="status"
                  aria-live="polite"
                >
                  Unsaved changes
                </p>
              ) : null}
              <Button
                type="submit"
                variant="solid"
                tone="black"
                className={styles.actionButton}
                disabled={isSubmitting || isPreparing}
              >
                Save changes
              </Button>
            </>
          ) : (
            <>
              <Button
                type="submit"
                name="intent"
                value="draft"
                variant="outline"
                tone="black"
                className={styles.actionButton}
                disabled={isSubmitting || isPreparing}
              >
                Save as draft
              </Button>
              <Button
                type="submit"
                name="intent"
                value="available"
                variant="solid"
                tone="black"
                className={styles.actionButton}
                disabled={isSubmitting || isPreparing}
              >
                Publish
              </Button>
            </>
          )}
        </div>
      </div>
    </form>
  );
}