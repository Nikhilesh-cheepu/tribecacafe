import type { Metadata } from "next";
import { getEventBySlug, listLiveEvents } from "@/lib/events-db";
import { parseCart, parseTicketOption } from "@/lib/tickets";

const SITE = "https://cafetribeca.in";

/** Same-origin OG image URL (proxied flyer — reliable for WhatsApp). */
export function eventOgImageUrl(eventId: string, version?: string | null) {
  const v = version ? `?v=${encodeURIComponent(version)}` : "";
  return `${SITE}/api/og/event/${encodeURIComponent(eventId)}${v}`;
}

/** OG/Twitter image for an event flyer. */
export function flyerOgImages(
  eventId: string,
  alt: string,
  version?: string | null,
) {
  const url = eventOgImageUrl(eventId, version);
  return [
    {
      url,
      alt,
      width: 1080,
      height: 1350,
      type: "image/png",
    },
  ];
}

function versionFromUrl(flyerUrl: string | null | undefined) {
  if (!flyerUrl) return null;
  // Bust WhatsApp cache when the flyer file changes (blob path has timestamp).
  const m = flyerUrl.match(/\/(\d{10,})-/);
  return m?.[1] || flyerUrl.slice(-24);
}

async function resolveEventFlyer(eventId: string) {
  if (!eventId || eventId === "weekend") {
    const live = await listLiveEvents();
    const hit = live.find((e) => e.flyerUrl) || live[0] || null;
    return hit
      ? {
          name: eventId === "weekend" ? "Both nights" : hit.name,
          flyerUrl: hit.flyerUrl,
          id: eventId === "weekend" ? "weekend" : hit.id,
        }
      : null;
  }
  const event = await getEventBySlug(eventId);
  if (!event) return null;
  return {
    name: event.name,
    flyerUrl: event.flyerUrl,
    blurb: event.blurb,
    day: event.day,
    date: event.date,
    id: event.id,
  };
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

  if (id === "weekend" || id === "both") {
    const live = await listLiveEvents();
    const a = live[0];
    const b = live[1];
    const ver = [versionFromUrl(a?.flyerUrl), versionFromUrl(b?.flyerUrl)]
      .filter(Boolean)
      .join("-");
    const pageTitle = "Both nights";
    const ogTitle = "Both nights · Tribeca Cafe";
    const description = "Book both nights at Tribeca Cafe, Kompally.";
    const images = [
      {
        url: eventOgImageUrl("weekend", ver || null),
        alt: ogTitle,
        width: 1200,
        height: 630,
        type: "image/png",
      },
    ];
    const ogUrl = eventOgImageUrl("weekend", ver || null);
    return {
      title: pageTitle,
      description,
      openGraph: {
        title: ogTitle,
        description,
        url: `${SITE}/tickets?event=weekend`,
        siteName: "Tribeca Cafe",
        type: "website",
        images,
      },
      twitter: {
        card: "summary_large_image",
        title: ogTitle,
        description,
        images: [ogUrl],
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
  const ver = versionFromUrl(event.flyerUrl);
  const images = event.flyerUrl ? flyerOgImages(event.id, event.name, ver) : undefined;
  const ogUrl = event.flyerUrl ? eventOgImageUrl(event.id, ver) : undefined;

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
      images: ogUrl ? [ogUrl] : undefined,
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
  const slug = resolved?.id || eventId;
  const flyerUrl = resolved?.flyerUrl ?? null;
  const ver = versionFromUrl(flyerUrl);

  const pageTitle = `${name} ticket`;
  const ogTitle = `${name} · Ticket · Tribeca Cafe`;
  const description = `Entry ticket · ${input.code} · Tribeca Cafe, Kompally`;
  const url = `${SITE}/ticket/${encodeURIComponent(input.code)}`;
  const images = flyerUrl ? flyerOgImages(slug, name, ver) : undefined;
  const ogUrl = flyerUrl ? eventOgImageUrl(slug, ver) : undefined;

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
      images: ogUrl ? [ogUrl] : undefined,
    },
  };
}
