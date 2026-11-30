import { cafeJsonLd } from "@/lib/seo";

/** Server-rendered LocalBusiness / Cafe JSON-LD for Google. */
export function CafeJsonLd() {
  const data = cafeJsonLd();
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
