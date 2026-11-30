import { list, put } from "@vercel/blob";
import { brand } from "@/lib/brand";

/** Home gallery tile ratio matches marquee frames (w-52/h-36 ≈ 13:9). */
export const GALLERY_ASPECT = "13 / 9";

export type GalleryItem = {
  id: string;
  url: string;
  title: string;
  kind?: "image" | "video";
};

export function galleryItemKind(item: Pick<GalleryItem, "url" | "kind">): "image" | "video" {
  if (item.kind === "video" || item.kind === "image") return item.kind;
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(item.url)) return "video";
  return "image";
}

export type SiteContent = {
  heroTitle: string;
  heroSubtitle: string;
  hoursLabel: string;
  hoursOpen: string;
  breakfastLabel: string;
  breakfastHours: string;
  studentsLabel: string;
  studentsOffer: string;
  coverType: "video" | "image";
  coverUrl: string;
  gallery: GalleryItem[];
  updatedAt: string;
};

const BLOB_PATH = "site/content.json";

export const defaultSiteContent = (): SiteContent => ({
  heroTitle: "Welcome to Tribeca Cafe",
  heroSubtitle: "Kompally",
  hoursLabel: "Open daily",
  hoursOpen: "8 AM – 11:30 PM",
  breakfastLabel: "Breakfast",
  breakfastHours: "8 AM – 11 AM",
  studentsLabel: "Students",
  studentsOffer: "10% off",
  coverType: "video",
  coverUrl: "/media/hero-loop.mp4",
  gallery: [
    { id: "g1", url: "/media/gallery-1.jpg", title: "Breakfast", kind: "image" },
    { id: "g2", url: "/media/gallery-2.jpg", title: "Nights", kind: "image" },
    { id: "g3", url: "/media/gallery-3.jpg", title: "Live", kind: "image" },
    { id: "g4", url: "/media/gallery-4.jpg", title: "Banquet", kind: "image" },
  ],
  updatedAt: new Date(0).toISOString(),
});

export async function getSiteContent(): Promise<SiteContent> {
  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return defaultSiteContent();
    const { blobs } = await list({ prefix: BLOB_PATH, limit: 1 });
    const hit = blobs.find((b) => b.pathname === BLOB_PATH) || blobs[0];
    if (!hit?.url) return defaultSiteContent();
    const res = await fetch(hit.url, { next: { revalidate: 30 } });
    if (!res.ok) return defaultSiteContent();
    const data = (await res.json()) as Partial<SiteContent>;
    return {
      ...defaultSiteContent(),
      ...data,
      gallery: Array.isArray(data.gallery) && data.gallery.length
        ? data.gallery
        : defaultSiteContent().gallery,
    };
  } catch (e) {
    console.error("[site-content] get", e);
    return defaultSiteContent();
  }
}

export async function saveSiteContent(next: SiteContent): Promise<SiteContent> {
  const payload: SiteContent = {
    ...defaultSiteContent(),
    ...next,
    gallery: Array.isArray(next.gallery) ? next.gallery : [],
    updatedAt: new Date().toISOString(),
  };
  await put(BLOB_PATH, JSON.stringify(payload, null, 2), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  return payload;
}

export function brandWhatsappParty() {
  return `${brand.whatsappUrl}?text=${encodeURIComponent(
    "Hi Tribeca — I’d like to book a banquet / private party table.",
  )}`;
}
