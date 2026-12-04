import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, DM_Sans } from "next/font/google";
import Footer from "@/components/Footer/Footer";
import { siteOrigin, siteUrl } from "@/lib/site";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#090909",
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Kaputei Motors",
    template: "%s | Kaputei Motors",
  },
  description:
    "Quality used cars, chosen with care. Kaputei Motors, Kenya.",
  applicationName: "Kaputei Motors",
  openGraph: {
    type: "website",
    locale: "en_KE",
    siteName: "Kaputei Motors",
    url: siteOrigin,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-KE"
      className={`${barlowCondensed.variable} ${dmSans.variable}`}
    >
      <body>
        <a className="skipLink" href="#main">
          Skip to main content
        </a>
        {children}
        <Footer />
      </body>
    </html>
  );
}
