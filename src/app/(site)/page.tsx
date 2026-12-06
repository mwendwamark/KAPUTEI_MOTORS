import type { Metadata } from "next";
import Hero from "@/components/Hero/Hero";
import Navbar from "@/components/Navbar/Navbar";
import { HERO_SLIDES } from "@/data/heroSlides";

const title = "Kaputei Motors | Clean cars. Chosen with care.";
const description =
  "Browse quality used cars at Kaputei Motors in Kenya. Carefully chosen vehicles, clear pricing and straightforward advice.";
const firstImage = HERO_SLIDES[0];

export const metadata: Metadata = {
  title: {
    absolute: title,
  },
  description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Kaputei Motors",
    locale: "en_KE",
    type: "website",
    images: [
      {
        url: firstImage.image,
        width: 2400,
        height: 1350,
        alt: firstImage.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [firstImage.image],
  },
};

export default function Home() {
  return (
    <>
      <Navbar variant="light-links" pathname="/" />
      <main id="main" tabIndex={-1}>
        <Hero />
      </main>
    </>
  );
}
