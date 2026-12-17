import { randomUUID } from "crypto";
import { db } from "@/prisma/db";
import { deleteMedia } from "@/lib/blob";
import { type CatalogEvent } from "@/lib/tickets";

function rowToCatalog(e: {
  slug: string;
  name: string;
  dayLabel: string;
  dateLabel: string;
  blurb: string;
  singlePrice: number;
  couplePrice: number;
  flyerUrl: string | null;
  accent: string;
  flyerGradient: string;
  live: boolean;
  sortOrder: number;
}): CatalogEvent {
  return {
    id: e.slug,
    name: e.name,
    day: e.dayLabel,
    date: e.dateLabel,
    blurb: e.blurb,
    singlePrice: e.singlePrice,
    couplePrice: e.couplePrice,
    flyerUrl: e.flyerUrl,
    accent: e.accent,
    flyerGradient: e.flyerGradient,
    live: e.live,
    sortOrder: e.sortOrder,
  };
}

export async function listLiveEvents(): Promise<CatalogEvent[]> {
  try {
    const rows = await db.orm.public.Event.where({ live: true }).all();
    return rows
      .map(rowToCatalog)
      .sort(
        (a, b) =>
          (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name),
      );
  } catch (e) {
    console.error("[events] listLiveEvents failed", e);
    return [];
  }
}

export async function listAllEvents(): Promise<CatalogEvent[]> {
  const rows = await db.orm.public.Event.all();
  return rows
    .map(rowToCatalog)
    .sort(
      (a, b) =>
        (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name),
    );
}

export async function getEventBySlug(slug: string): Promise<CatalogEvent | null> {
  const row = await db.orm.public.Event.where({ slug }).first();
  return row ? rowToCatalog(row) : null;
}

export async function createEvent(input: {
  slug: string;
  name: string;
  dayLabel: string;
  dateLabel: string;
  blurb?: string;
  singlePrice: number;
  couplePrice: number;
  flyerUrl?: string | null;
  accent?: string;
  flyerGradient?: string;
  live?: boolean;
}) {
  const slug = input.slug
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  if (!slug) throw new Error("Invalid slug");

  const all = await db.orm.public.Event.all();
  const sortOrder = all.length;

  await db.orm.public.Event.create({
    id: randomUUID(),
    slug,
    name: input.name.trim(),
    dayLabel: input.dayLabel.trim(),
    dateLabel: input.dateLabel.trim(),
    blurb: (input.blurb || "").trim(),
    singlePrice: Math.round(input.singlePrice),
    couplePrice: Math.round(input.couplePrice),
    flyerUrl: input.flyerUrl ?? null,
    accent: input.accent || "#EC407A",
    flyerGradient:
      input.flyerGradient ||
      "linear-gradient(160deg,#7CB342 0%,#000 45%,#EC407A 100%)",
    live: input.live ?? true,
    sortOrder,
  });

  return getEventBySlug(slug);
}

export async function updateEventFlyer(slug: string, flyerUrl: string) {
  const row = await db.orm.public.Event.where({ slug }).first();
  if (!row) throw new Error("Event not found");
  await db.orm.public.Event.where({ id: row.id }).update({ flyerUrl });
  return getEventBySlug(slug);
}

export async function updateEvent(
  slug: string,
  patch: Partial<{
    name: string;
    dayLabel: string;
    dateLabel: string;
    blurb: string;
    singlePrice: number;
    couplePrice: number;
    flyerUrl: string | null;
    accent: string;
    flyerGradient: string;
    live: boolean;
    sortOrder: number;
  }>,
) {
  const row = await db.orm.public.Event.where({ slug }).first();
  if (!row) throw new Error("Event not found");

  const data: Record<string, unknown> = {};
  if (patch.name !== undefined) data.name = patch.name.trim();
  if (patch.dayLabel !== undefined) data.dayLabel = patch.dayLabel.trim();
  if (patch.dateLabel !== undefined) data.dateLabel = patch.dateLabel.trim();
  if (patch.blurb !== undefined) data.blurb = patch.blurb.trim();
  if (patch.singlePrice !== undefined) data.singlePrice = Math.round(patch.singlePrice);
  if (patch.couplePrice !== undefined) data.couplePrice = Math.round(patch.couplePrice);
  if (patch.flyerUrl !== undefined) data.flyerUrl = patch.flyerUrl;
  if (patch.accent !== undefined) data.accent = patch.accent;
  if (patch.flyerGradient !== undefined) data.flyerGradient = patch.flyerGradient;
  if (patch.live !== undefined) data.live = patch.live;
  if (patch.sortOrder !== undefined) data.sortOrder = patch.sortOrder;

  if (Object.keys(data).length === 0) return getEventBySlug(slug);
  await db.orm.public.Event.where({ id: row.id }).update(data);
  return getEventBySlug(slug);
}

export async function deleteEvent(slug: string) {
  const row = await db.orm.public.Event.where({ slug }).first();
  if (!row) throw new Error("Event not found");
  await db.orm.public.Event.where({ id: row.id }).delete();
  // Remove the cover from Blob too so nothing is left behind.
  if (row.flyerUrl) {
    try {
      await deleteMedia(row.flyerUrl);
    } catch (e) {
      console.error("[events] flyer blob delete failed", e);
    }
  }
  return { ok: true as const, slug };
}
