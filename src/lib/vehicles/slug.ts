import { COMMON_MAKES } from "./options";

const MAKE_LOOKUP = new Map(
  COMMON_MAKES.map((make) => [make.toLowerCase(), make]),
);

export function normaliseWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function normaliseMake(value: string): string {
  const cleaned = normaliseWhitespace(value);

  return MAKE_LOOKUP.get(cleaned.toLowerCase()) ?? cleaned;
}

export function normaliseModel(value: string): string {
  return normaliseWhitespace(value);
}

export function slugifyPart(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateSlugSuffix(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);

  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join(
    "",
  );
}

type SlugInput = {
  year: number;
  make: string;
  model: string;
  variant?: string | null;
};

export function buildVehicleSlug(input: SlugInput, suffix: string): string {
  const parts = [
    String(input.year),
    slugifyPart(input.make),
    slugifyPart(input.model),
    input.variant ? slugifyPart(input.variant) : "",
  ].filter((part) => part.length > 0);

  return `${parts.join("-")}-${suffix}`;
}
