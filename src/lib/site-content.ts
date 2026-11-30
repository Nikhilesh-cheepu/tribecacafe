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
const MEMORY_TTL_MS = 20_000;

/** Text-only defaults — no local /media stock so home never flashes old assets. */
export const defaultSiteContent = (): SiteContent => ({
  heroTitle: "Welcome to Tribeca Cafe",
  heroSubtitle: "Kompally",
  hoursLabel: "Open daily",
  hoursOpen: "8 AM – 11:30 PM",
  breakfastLabel: "Breakfast",
  breakfastHours: "8 AM – 11 AM",
  studentsLabel: "Students",
  studentsOffer: "10% off",
  coverType: "image",
  coverUrl: "",
  gallery: [],
  updatedAt: new Date(0).toISOString(),
});

let cachedBlobUrl: string | null = process.env.SITE_CONTENT_BLOB_URL?.trim() || null;
let memory:
  | {
      at: number;
      data: SiteContent;
    }
  | null = null;

export function clearSiteContentCache() {
  memory = null;
}

async function resolveBlobUrl(): Promise<string | null> {
  if (cachedBlobUrl) return cachedBlobUrl;
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  const { blobs } = await list({ prefix: BLOB_PATH, limit: 5 });
  const hit = blobs.find((b) => b.pathname === BLOB_PATH) || blobs[0];
  if (!hit?.url) return null;
  cachedBlobUrl = hit.url;
  return cachedBlobUrl;
}

function normalize(data: Partial<SiteContent>): SiteContent {
  const gallery = Array.isArray(data.gallery) ? data.gallery : [];
  return {
    ...defaultSiteContent(),
    ...data,
    gallery,
    coverUrl: typeof data.coverUrl === "string" ? data.coverUrl : "",
    coverType: data.coverType === "video" || data.coverType === "image" ? data.coverType : "image",
  };
}

export async function getSiteContent(): Promise<SiteContent> {
  try {
    if (memory && Date.now() - memory.at < MEMORY_TTL_MS) {
      return memory.data;
    }
    if (!process.env.BLOB_READ_WRITE_TOKEN && !cachedBlobUrl) {
      return defaultSiteContent();
    }
    const url = await resolveBlobUrl();
    if (!url) return defaultSiteContent();
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return defaultSiteContent();
    const data = normalize((await res.json()) as Partial<SiteContent>);
    memory = { at: Date.now(), data };
    return data;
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
  const blob = await put(BLOB_PATH, JSON.stringify(payload, null, 2), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  cachedBlobUrl = blob.url;
  memory = { at: Date.now(), data: payload };
  return payload;
}

export function brandWhatsappParty() {
  return `${brand.whatsappUrl}?text=${encodeURIComponent(
    "Hi Tribeca — I’d like to book a banquet / private party table.",
  )}`;
}
