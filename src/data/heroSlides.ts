export type HeroSlide = {
  id: string;
  vehicle: string;
  summary: string;
  year: number;
  mileage: number;
  transmission: string;
  price: number;
  image: string;
  alt: string;
};

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: "toyota-land-cruiser-prado",
    vehicle: "Toyota Land Cruiser Prado",
    summary:
      "A dependable, well-kept SUV with a full service history and a calm, composed drive.",
    year: 2019,
    mileage: 68000,
    transmission: "Automatic",
    price: 5850000,
    image: "/hero/hero-img3.webp",
    alt: "Toyota Land Cruiser Prado parked on a gravel road at dusk.",
  },
  {
    id: "mazda-cx-5",
    vehicle: "Mazda CX-5",
    summary:
      "A precise, economical crossover with low mileage and a clean, uncomplicated cabin.",
    year: 2021,
    mileage: 42500,
    transmission: "Automatic",
    price: 3450000,
    image: "/hero/hero-img1.webp",
    alt: "Mazda CX-5 parked outside a modern showroom.",
  },
  {
    id: "subaru-forester",
    vehicle: "Subaru Forester",
    summary:
      "A practical all-wheel-drive estate, inspected and prepared for long-distance Kenyan roads.",
    year: 2018,
    mileage: 89000,
    transmission: "Manual",
    price: 2780000,
    image: "/hero/hero-img2.webp",
    alt: "Subaru Forester on a rural road in the late afternoon.",
  },
];
