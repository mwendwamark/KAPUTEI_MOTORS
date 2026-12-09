import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, DM_Sans } from "next/font/google";
import { allowIndexing } from "@/lib/indexing";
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
  verification: {
    google: "hvtvgLUAEEBi-hqFdayn1BtW7uQOORA74u-rJ_xKVu4",
  },
  openGraph: {
    type: "website",
    locale: "en_KE",
    siteName: "Kaputei Motors",
    url: siteOrigin,
  },
  ...(allowIndexing
    ? {}
    : { robots: { index: false, follow: false } }),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-KE"
      data-scroll-behavior="smooth"
      className={`${barlowCondensed.variable} ${dmSans.variable}`}
    >
      <body>
        <a className="skipLink" href="#main">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
