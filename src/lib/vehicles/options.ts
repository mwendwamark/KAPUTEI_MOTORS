export const COMMON_MAKES = [
  "Toyota",
  "Nissan",
  "Subaru",
  "Mazda",
  "Honda",
  "Mitsubishi",
  "Suzuki",
  "Isuzu",
  "Ford",
  "Volkswagen",
  "Mercedes-Benz",
  "BMW",
  "Audi",
  "Land Rover",
  "Peugeot",
  "Hyundai",
  "Kia",
  "Volvo",
  "Lexus",
  "Jeep",
  "Chevrolet",
  "Renault",
  "Datsun",
] as const;

export const BODY_TYPES = [
  { value: "suv", label: "SUV" },
  { value: "sedan", label: "Sedan" },
  { value: "hatchback", label: "Hatchback" },
  { value: "station_wagon", label: "Station wagon" },
  { value: "pickup", label: "Pickup" },
  { value: "van", label: "Van" },
  { value: "coupe", label: "Coupe" },
  { value: "convertible", label: "Convertible" },
  { value: "minibus", label: "Minibus" },
] as const;

export const CONDITIONS = [
  { value: "locally_used", label: "Locally used" },
  { value: "foreign_used", label: "Foreign used" },
  { value: "new", label: "New" },
] as const;

export const TRANSMISSIONS = [
  { value: "automatic", label: "Automatic" },
  { value: "manual", label: "Manual" },
] as const;

export const DOOR_OPTIONS = [2, 3, 4, 5, 6] as const;

export const FUEL_TYPES = [
  { value: "petrol", label: "Petrol" },
  { value: "diesel", label: "Diesel" },
  { value: "hybrid", label: "Hybrid" },
  { value: "plug_in_hybrid", label: "Plug-in hybrid" },
  { value: "electric", label: "Electric" },
] as const;

export const DRIVE_TYPES = [
  { value: "2wd", label: "2WD" },
  { value: "4wd", label: "4WD" },
  { value: "awd", label: "AWD" },
] as const;

export const SERVICE_HISTORY = [
  { value: "full", label: "Full" },
  { value: "partial", label: "Partial" },
  { value: "unknown", label: "Unknown" },
] as const;

export const FEATURE_PRESETS = [
  "Air conditioning",
  "Alloy wheels",
  "Apple CarPlay",
  "Android Auto",
  "Bluetooth",
  "Cruise control",
  "Heated seats",
  "Keyless entry",
  "Leather seats",
  "Navigation",
  "Parking sensors",
  "Reverse camera",
  "Sunroof",
  "Tow bar",
] as const;

export const MAX_PHOTOS = 12;
export const MAX_FEATURES = 40;
export const MAX_FEATURE_LENGTH = 40;
export const MAX_DESCRIPTION_LENGTH = 600;
export const MAX_ORIGINAL_PHOTO_BYTES = 25 * 1024 * 1024;
export const MAX_UPLOAD_PHOTO_BYTES = 2 * 1024 * 1024;

export const MIN_VEHICLE_YEAR = 1980;
export const MAX_VEHICLE_YEAR = 2100;

export function maxVehicleYear(): number {
  return MAX_VEHICLE_YEAR;
}
