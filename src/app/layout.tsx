import type { Metadata } from "next";
import { Bebas_Neue, Instrument_Serif, Nunito } from "next/font/google";
import { Footer } from "@/components/Footer";
import { LocalBusinessSchema } from "@/components/LocalBusinessSchema";
import { Providers } from "@/components/providers";
import "./globals.css";

const cinema = Bebas_Neue({
  variable: "--font-cinema",
  subsets: ["latin"],
  weight: "400",
});

const display = Instrument_Serif({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const body = Nunito({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Tribeca Cafe · Kompally | Open 8 AM–12 AM",
    template: "%s · Tribeca Cafe",
  },
  description:
    "Tribeca Cafe in Kompally, Hyderabad — open daily 8 AM to 12 AM. Breakfast 8–11 AM, student ID 10% off, live music weekends, parties & banquet / private party tables. Tickets online.",
  metadataBase: new URL("https://cafetribeca.in"),
  alternates: { canonical: "https://cafetribeca.in" },
  openGraph: {
    title: "Tribeca Cafe · Kompally",
    description:
      "Cafe open 8 AM–12 AM daily. Breakfast, weekend live music, student discount, parties & banquet seating.",
    url: "https://cafetribeca.in",
    siteName: "Tribeca Cafe",
    locale: "en_IN",
    type: "website",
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
      className={`${cinema.variable} ${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg text-ink">
        <LocalBusinessSchema />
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
