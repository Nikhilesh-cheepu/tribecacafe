import { brand } from "@/lib/brand";

export const SITE_URL = "https://cafetribeca.in";

/** Primary phrases people search for this cafe. */
export const SEO_KEYWORDS = [
  "Tribeca Cafe",
  "Tribeca Cafe Kompally",
  "Tribeca Kompally",
  "cafe in Kompally",
  "best cafe Kompally",
  "Tribeca Hyderabad",
  "cafe Tribeca Kompally",
  "breakfast Kompally",
  "party cafe Kompally",
  "banquet Kompally",
] as const;

export function cafeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: brand.name,
        alternateName: ["Tribeca Cafe Kompally", "Cafe Tribeca", "Tribeca Kompally"],
        description:
          "Tribeca Cafe in Kompally, Hyderabad — cafe, breakfast, live music, tickets, parties & banquet seating.",
        publisher: { "@id": `${SITE_URL}/#cafe` },
        inLanguage: "en-IN",
      },
      {
        "@type": ["CafeOrCoffeeShop", "Restaurant"],
        "@id": `${SITE_URL}/#cafe`,
        name: brand.name,
        alternateName: ["Tribeca Cafe Kompally", "Tribeca Kompally"],
        url: SITE_URL,
        image: [`${SITE_URL}/apple-icon.png`, `${SITE_URL}${brand.logoWhite}`],
        logo: `${SITE_URL}${brand.logoMarkWhite}`,
        description:
          "Cafe in Kompally, Hyderabad. Open daily 8 AM–11:30 PM. Breakfast 8–11 AM, student ID 10% off, weekend live music, parties and banquet / private party tables. Book event tickets online.",
        telephone: "+918978634613",
        priceRange: "₹₹",
        servesCuisine: ["Cafe", "Continental", "Italian", "Chinese", "Coffee", "Breakfast"],
        acceptsReservations: "True",
        address: {
          "@type": "PostalAddress",
          streetAddress: "1st Floor, Ruby Block, Medchal Road, Sri Ganesh Nagar",
          addressLocality: "Kompally",
          addressRegion: "Telangana",
          postalCode: "500100",
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: brand.geo.lat,
          longitude: brand.geo.lng,
        },
        hasMap: brand.mapsDirectionsUrl,
        sameAs: [
          brand.googleProfileUrl,
          brand.instagramUrl,
          brand.zomatoUrl,
          brand.swiggyUrl,
        ],
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
            opens: "08:00",
            closes: "23:30",
          },
        ],
        potentialAction: [
          {
            "@type": "OrderAction",
            target: `${SITE_URL}/tickets`,
            name: "Book tickets",
          },
          {
            "@type": "ReserveAction",
            target: brand.whatsappUrl,
            name: "Book banquet / party table",
          },
        ],
      },
    ],
  };
}
