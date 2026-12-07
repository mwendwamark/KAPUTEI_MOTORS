export type RunningCostInput = {
  fuelType: string | null;
  fuelEconomyKmpl: number | null;
  priceKes: number;
  assumedKmPerYear: number | null;
  fuelPricePetrolKes: number | null;
  fuelPriceDieselKes: number | null;
  insuranceRatePct: number | null;
};

export type RunningCostEstimate = {
  fuelPerYear: number | null;
  insurancePerYear: number | null;
  totalPerYear: number;
  fuelPricePerLitre: number | null;
  kmPerYear: number;
  insuranceRatePct: number | null;
};

const DEFAULT_KM_PER_YEAR = 15_000;

function positive(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : null;
}

function fuelPriceFor(
  input: RunningCostInput,
): { price: number; kmPerYear: number } | null {
  if (!input.fuelType || input.fuelType === "electric") {
    return null;
  }

  const price =
    input.fuelType === "diesel"
      ? positive(input.fuelPriceDieselKes)
      : input.fuelType === "petrol" ||
          input.fuelType === "hybrid" ||
          input.fuelType === "plug_in_hybrid"
        ? positive(input.fuelPricePetrolKes)
        : null;

  if (!price) {
    return null;
  }

  return {
    price,
    kmPerYear: positive(input.assumedKmPerYear) ?? DEFAULT_KM_PER_YEAR,
  };
}

export function estimateRunningCost(
  input: RunningCostInput,
): RunningCostEstimate | null {
  if (input.fuelType === "electric") {
    return null;
  }

  const fuel = fuelPriceFor(input);
  const economy = positive(input.fuelEconomyKmpl);
  const fuelPerYear =
    fuel && economy
      ? Math.round((fuel.kmPerYear / economy) * fuel.price)
      : null;

  const insuranceRate = positive(input.insuranceRatePct);
  const insurancePerYear =
    insuranceRate && input.priceKes > 0
      ? Math.round((input.priceKes * insuranceRate) / 100)
      : null;

  if (fuelPerYear === null && insurancePerYear === null) {
    return null;
  }

  return {
    fuelPerYear,
    insurancePerYear,
    totalPerYear: (fuelPerYear ?? 0) + (insurancePerYear ?? 0),
    fuelPricePerLitre: fuelPerYear !== null ? (fuel?.price ?? null) : null,
    kmPerYear: fuel?.kmPerYear ?? DEFAULT_KM_PER_YEAR,
    insuranceRatePct: insurancePerYear !== null ? insuranceRate : null,
  };
}
