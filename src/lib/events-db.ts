import { randomUUID } from "crypto";
import { db } from "@/prisma/db";
import { EVENTS, type CatalogEvent } from "@/lib/tickets";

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

async function seedDefaultsIfEmpty() {
  const existing = await db.orm.public.Event.all();
  if (existing.length > 0) return;
  let order = 0;
  for (const e of EVENTS) {
    await db.orm.public.Event.create({
      id: randomUUID(),
      slug: e.id,
      name: e.name,
      dayLabel: e.day,
      dateLabel: e.date,
      blurb: e.blurb,
      singlePrice: e.singlePrice,
      couplePrice: e.couplePrice,
      flyerUrl: null,
      accent: e.accent,
      flyerGradient: e.flyerGradient,
      live: true,
      sortOrder: order++,
    });
  }
}

export async function listLiveEvents(): Promise<CatalogEvent[]> {
  try {
    await seedDefaultsIfEmpty();
    const rows = await db.orm.public.Event.where({ live: true }).all();
    return rows
      .map(rowToCatalog)
      .sort(
        (a, b) =>
          (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name),
      );
  } catch (e) {
    console.error("[events] listLiveEvents fallback", e);
    return EVENTS.map((e) => ({ ...e, flyerUrl: null, live: true, sortOrder: 0 }));
  }
}

export async function listAllEvents(): Promise<CatalogEvent[]> {
  await seedDefaultsIfEmpty();
  const rows = await db.orm.public.Event.all();
  return rows
    .map(rowToCatalog)
    .sort(
      (a, b) =>
        (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name),
    );
}

export async function getEventBySlug(slug: string): Promise<CatalogEvent | null> {
  await seedDefaultsIfEmpty();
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
