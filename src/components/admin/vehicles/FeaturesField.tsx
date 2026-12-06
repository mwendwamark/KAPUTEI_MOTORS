"use client";

import { useState } from "react";
import { AlertCircleIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Button from "@/components/Button/Button";
import Input from "@/components/ui/Field/Input";
import {
  FEATURE_PRESETS,
  MAX_FEATURE_LENGTH,
  MAX_FEATURES,
} from "@/lib/vehicles/options";
import styles from "./AddVehicleForm.module.css";

const PRESET_SET = new Set<string>(FEATURE_PRESETS);

type FeaturesFieldProps = {
  features: string[];
  onChange: (features: string[]) => void;
  error?: string | null;
  disabled?: boolean;
};

export default function FeaturesField({
  features,
  onChange,
  error,
  disabled = false,
}: FeaturesFieldProps) {
  const [custom, setCustom] = useState("");
  const [customError, setCustomError] = useState<string | null>(null);
  const atLimit = features.length >= MAX_FEATURES;
  const message = customError ?? error ?? null;
  const describedBy = message
    ? "features-error"
    : "features-hint";

  const togglePreset = (feature: string) => {
    if (disabled) {
      return;
    }

    setCustomError(null);

    if (features.includes(feature)) {
      onChange(features.filter((item) => item !== feature));
      return;
    }

    if (atLimit) {
      setCustomError(`Add no more than ${MAX_FEATURES} features.`);
      return;
    }

    onChange([...features, feature]);
  };

  const addCustom = () => {
    if (disabled) {
      return;
    }

    const value = custom.trim().replace(/\s+/g, " ");

    if (!value) {
      return;
    }

    if (value.length > MAX_FEATURE_LENGTH) {
      setCustomError(
        `Each feature must be ${MAX_FEATURE_LENGTH} characters or fewer.`,
      );
      return;
    }

    if (
      features.some(
        (feature) => feature.toLowerCase() === value.toLowerCase(),
      )
    ) {
      setCustomError("That feature is already added.");
      return;
    }

    if (atLimit) {
      setCustomError(`Add no more than ${MAX_FEATURES} features.`);
      return;
    }

    onChange([...features, value]);
    setCustom("");
    setCustomError(null);
  };

  const customFeatures = features.filter(
    (feature) => !PRESET_SET.has(feature),
  );

  return (
    <fieldset
      className={styles.features}
      id="features-group"
      tabIndex={-1}
      aria-describedby={describedBy}
    >
      <legend className={styles.legend}>Features</legend>
      <p className={styles.featureHint} id="features-hint">
        Select the features this vehicle has, or add your own. Up to{" "}
        {MAX_FEATURES} features.
      </p>

      <div className={styles.featureGrid}>
        {FEATURE_PRESETS.map((feature) => {
          const selected = features.includes(feature);

          return (
            <button
              key={feature}
              type="button"
              className={styles.featureToggle}
              aria-pressed={selected}
              onClick={() => togglePreset(feature)}
              disabled={disabled}
            >
              {feature}
            </button>
          );
        })}
      </div>

      <div className={styles.customRow}>
        <label className={styles.srOnly} htmlFor="custom-feature">
          Add another feature
        </label>
        <Input
          id="custom-feature"
          value={custom}
          maxLength={MAX_FEATURE_LENGTH}
          placeholder="Add another feature"
          onChange={(event) => {
            setCustom(event.target.value);
            setCustomError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addCustom();
            }
          }}
          disabled={disabled || atLimit}
        />
        <Button
          type="button"
          variant="outline"
          tone="black"
          icon={PlusSignIcon}
          iconPosition="before"
          onClick={addCustom}
          disabled={disabled || atLimit || custom.trim().length === 0}
        >
          Add
        </Button>
      </div>

      {customFeatures.length > 0 ? (
        <ul className={styles.customList}>
          {customFeatures.map((feature) => (
            <li key={feature} className={styles.customChip}>
              <span>{feature}</span>
              <button
                type="button"
                className={styles.chipRemove}
                aria-label={`Remove ${feature}`}
                onClick={() =>
                  onChange(features.filter((item) => item !== feature))
                }
                disabled={disabled}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <p className={styles.featureCount} aria-live="polite">
        {features.length} of {MAX_FEATURES} features selected
      </p>

      {message ? (
        <p className={styles.fieldError} id="features-error" role="alert">
          <HugeiconsIcon
            icon={AlertCircleIcon}
            size={16}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>{message}</span>
        </p>
      ) : null}
    </fieldset>
  );
}
