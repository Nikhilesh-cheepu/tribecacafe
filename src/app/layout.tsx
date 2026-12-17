import type { Metadata } from "next";
import { Bebas_Neue, Instrument_Serif, Nunito } from "next/font/google";
import { CafeJsonLd } from "@/components/CafeJsonLd";
import { ChristmasGarland } from "@/components/ChristmasDecor";
import { Footer } from "@/components/Footer";
import { LocalBusinessSchema } from "@/components/LocalBusinessSchema";
import { Providers } from "@/components/providers";
import { Snowfall } from "@/components/Snowfall";
import { brand } from "@/lib/brand";
import { CHRISTMAS } from "@/lib/season";
import { SEO_KEYWORDS, SITE_URL } from "@/lib/seo";
import "./globals.css";

const cinema = Bebas_Neue({
  variable: "--font-cinema",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: true,
});

const display = Instrument_Serif({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  preload: true,
});

const body = Nunito({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: {
    default: "Tribeca Cafe Kompally | Cafe in Hyderabad · Open 8 AM–11:30 PM",
    template: "%s · Tribeca Cafe",
  },
  description:
    "Tribeca Cafe Kompally, Hyderabad — open daily 8 AM–11:30 PM. Breakfast 8–11 AM, student ID 10% off, weekend live music, parties & banquet tables. Book tickets at cafetribeca.in.",
  keywords: [...SEO_KEYWORDS],
  applicationName: brand.name,
  authors: [{ name: brand.name, url: SITE_URL }],
  creator: brand.name,
  publisher: brand.name,
  category: "food",
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: "Tribeca Cafe Kompally | Cafe in Hyderabad",
    description:
      "Cafe in Kompally open 8 AM–11:30 PM daily. Breakfast, student discount, live music, parties & banquet seating. Book tickets online.",
    url: SITE_URL,
    siteName: "Tribeca Cafe",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/apple-icon.png",
        width: 180,
        height: 180,
        alt: "Tribeca Cafe Kompally",
      },
      {
        url: brand.logoWhite,
        width: 1024,
        height: 1024,
        alt: "Tribeca Cafe logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tribeca Cafe Kompally | Cafe in Hyderabad",
    description:
      "Open daily 8 AM–11:30 PM in Kompally. Breakfast, live music, parties & tickets online.",
    images: ["/apple-icon.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  other: {
    "geo.region": "IN-TG",
    "geo.placename": "Kompally, Hyderabad",
    "geo.position": `${brand.geo.lat};${brand.geo.lng}`,
    ICBM: `${brand.geo.lat}, ${brand.geo.lng}`,
  },
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    apple: [{ url: "/apple-icon.png", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cinema.variable} ${display.variable} ${body.variable} h-full antialiased${
        CHRISTMAS ? " xmas" : ""
      }`}
    >
      <body className="min-h-full bg-bg text-ink">
        <CafeJsonLd />
        <LocalBusinessSchema />
        {CHRISTMAS ? (
          <>
            <ChristmasGarland />
            <Snowfall />
          </>
        ) : null}
        <Providers>
          <div className="flex min-h-full flex-col">
            <div className="flex-1">{children}</div>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
