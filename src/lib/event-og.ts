import type { Metadata } from "next";
import { getEventBySlug, listLiveEvents } from "@/lib/events-db";
import { parseCart, parseTicketOption } from "@/lib/tickets";

const SITE = "https://cafetribeca.in";

/** OG/Twitter image for an event flyer (absolute URL). */
export function flyerOgImages(flyerUrl: string | null | undefined, alt: string) {
  if (!flyerUrl?.trim()) return undefined;
  return [
    {
      url: flyerUrl,
      alt,
      width: 1080,
      height: 1350,
    },
  ];
}

async function resolveEventFlyer(eventId: string) {
  if (!eventId || eventId === "weekend") {
    const live = await listLiveEvents();
    const hit = live.find((e) => e.flyerUrl) || live[0] || null;
    return hit
      ? { name: eventId === "weekend" ? "Both nights" : hit.name, flyerUrl: hit.flyerUrl }
      : null;
  }
  const event = await getEventBySlug(eventId);
  if (!event) return null;
  return { name: event.name, flyerUrl: event.flyerUrl, blurb: event.blurb, day: event.day, date: event.date, id: event.id };
}

/** Metadata for `/tickets?event=…` share links. */
export async function ticketsShareMetadata(eventId: string | null | undefined): Promise<Metadata> {
  const id = eventId?.trim() || "";
  if (!id) {
    return {
      title: "Tickets · Tribeca Cafe Kompally",
      description:
        "Book Tribeca Cafe Kompally event tickets — Folk Night, Sundowner, and live music nights. Pay online or at the venue.",
      alternates: { canonical: `${SITE}/tickets` },
    };
  }

  if (id === "weekend") {
    const live = await listLiveEvents();
    const withFlyers = live.filter((e) => e.flyerUrl);
    const images = withFlyers.flatMap((e) => flyerOgImages(e.flyerUrl, e.name) || []);
    const pageTitle = "Both nights";
    const ogTitle = "Both nights · Tribeca Cafe";
    const description = "Book both nights at Tribeca Cafe, Kompally.";
    return {
      title: pageTitle,
      description,
      openGraph: {
        title: ogTitle,
        description,
        url: `${SITE}/tickets?event=weekend`,
        siteName: "Tribeca Cafe",
        type: "website",
        images: images.length ? images : undefined,
      },
      twitter: {
        card: images.length ? "summary_large_image" : "summary",
        title: ogTitle,
        description,
        images: withFlyers[0]?.flyerUrl ? [withFlyers[0].flyerUrl] : undefined,
      },
    };
  }

  const event = await getEventBySlug(id);
  if (!event) {
    return {
      title: "Tickets",
      description: "Book nights at Tribeca Cafe, Kompally.",
    };
  }

  const pageTitle = event.name;
  const ogTitle = `${event.name} · Tribeca Cafe`;
  const description =
    event.blurb ||
    `${event.name} · ${event.day} ${event.date} at Tribeca Cafe, Kompally. Book tickets online.`;
  const url = `${SITE}/tickets?event=${encodeURIComponent(event.id)}`;
  const images = flyerOgImages(event.flyerUrl, event.name);

  return {
    title: pageTitle,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: ogTitle,
      description,
      url,
      siteName: "Tribeca Cafe",
      type: "website",
      images,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: ogTitle,
      description,
      images: event.flyerUrl ? [event.flyerUrl] : undefined,
    },
  };
}

function eventIdFromTicketKey(eventKey: string) {
  const cart = parseCart(eventKey);
  if (cart) return cart.eventId;
  return parseTicketOption(eventKey).eventId;
}

/** Metadata for a purchased ticket page share (`/ticket/[code]`). */
export async function ticketCodeShareMetadata(input: {
  code: string;
  eventKey: string;
  eventLabel: string;
}): Promise<Metadata> {
  const eventId = eventIdFromTicketKey(input.eventKey);
  const resolved = await resolveEventFlyer(eventId);
  const name = resolved?.name || input.eventLabel;
  const flyerUrl = resolved?.flyerUrl ?? null;

  const pageTitle = `${name} ticket`;
  const ogTitle = `${name} · Ticket · Tribeca Cafe`;
  const description = `Entry ticket · ${input.code} · Tribeca Cafe, Kompally`;
  const url = `${SITE}/ticket/${encodeURIComponent(input.code)}`;
  const images = flyerOgImages(flyerUrl, name);

  return {
    title: pageTitle,
    description,
    openGraph: {
      title: ogTitle,
      description,
      url,
      siteName: "Tribeca Cafe",
      type: "website",
      images,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: ogTitle,
      description,
      images: flyerUrl ? [flyerUrl] : undefined,
    },
  };
}
