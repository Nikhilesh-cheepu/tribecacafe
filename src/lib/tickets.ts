export type TicketMode = "single" | "couple";
/** Any catalog ticket key: `{slug}`, `{slug}_couple`, `weekend`, `weekend_couple`. */
export type TicketOptionId = string;

/** Seed / fallback catalog (DB Event rows win when present). */
export type CatalogEvent = {
  id: string;
  name: string;
  day: string;
  date: string;
  singlePrice: number;
  couplePrice: number;
  blurb: string;
  accent: string;
  flyerGradient: string;
  flyerUrl: string | null;
  live?: boolean;
  sortOrder?: number;
};

/** @deprecated use CatalogEvent — kept for seed typing */
export type EventTicket = CatalogEvent;
export type EventId = "folk" | "sundowner";

export const EVENTS: CatalogEvent[] = [
  {
    id: "folk",
    name: "Folk Night",
    day: "Saturday",
    date: "5 Dec",
    singlePrice: 299,
    couplePrice: 499,
    blurb: "Live folk. Terrace loud. Kompally night one.",
    accent: "#EC407A",
    flyerGradient: "linear-gradient(160deg,#7CB342 0%,#000 45%,#EC407A 100%)",
    flyerUrl: null,
  },
  {
    id: "sundowner",
    name: "Sundowner",
    day: "Sunday",
    date: "6 Dec",
    singlePrice: 299,
    couplePrice: 499,
    blurb: "Sunset pours. Soft close. Night two.",
    accent: "#42A5F5",
    flyerGradient: "linear-gradient(160deg,#42A5F5 0%,#000 42%,#FFA726 100%)",
    flyerUrl: null,
  },
];

/** ₹100 off when booking both of the first two live events */
export const BOTH_EVENTS_SAVE = 100;

/** Admins still see list price; checkout charges this (server-enforced). */
export const ADMIN_CHECKOUT_RUPEES = 1;

export function adminPayPrice(listPriceRupees: number, isAdmin: boolean) {
  const list = Math.max(0, listPriceRupees);
  if (!isAdmin || list <= 0) {
    return { listPrice: list, payPrice: list, discount: 0 };
  }
  const payPrice = Math.min(list, ADMIN_CHECKOUT_RUPEES);
  return {
    listPrice: list,
    payPrice,
    discount: Math.max(0, list - payPrice),
  };
}

/** Ticket prices are whole rupees. 0 means free entry. */
export function isValidEventPrice(n: number) {
  return Number.isFinite(n) && n >= 0 && n <= 100_000;
}

export function formatTicketPrice(rupees: number) {
  return rupees <= 0 ? "Free" : `₹${rupees}`;
}

/** Deep link into the tickets book UI for an event (or both-nights bundle). */
export function eventSharePath(eventId: string) {
  return `/tickets?event=${encodeURIComponent(eventId)}`;
}

export function bothEventsPriceFrom(
  events: CatalogEvent[],
  mode: TicketMode,
) {
  const pair = events.slice(0, 2);
  if (pair.length < 2) return 0;
  const sum = pair.reduce(
    (acc, e) => acc + (mode === "couple" ? e.couplePrice : e.singlePrice),
    0,
  );
  return Math.max(0, sum - BOTH_EVENTS_SAVE);
}

export function bothEventsPrice(mode: TicketMode) {
  return bothEventsPriceFrom(EVENTS, mode);
}

export const WEEKEND = {
  id: "weekend" as const,
  name: "Both events",
  get price() {
    return bothEventsPrice("single");
  },
  days: "Sat + Sun",
};

export const SINGLE_NOTE = "Only valid for one person.";
export const COUPLE_NOTE = "Must be one male and one female.";

/** Mixed cart: `cart:{eventId}:{singleQty}:{coupleQty}` (eventId has no colons). */
export type CartSelection = {
  eventId: string;
  singleQty: number;
  coupleQty: number;
};

export function encodeCart(cart: CartSelection) {
  return `cart:${cart.eventId}:${cart.singleQty}:${cart.coupleQty}`;
}

export function parseCart(id: string): CartSelection | null {
  if (!id.startsWith("cart:")) return null;
  const parts = id.split(":");
  if (parts.length !== 4) return null;
  const eventId = parts[1] || "";
  const singleQty = Number(parts[2]);
  const coupleQty = Number(parts[3]);
  if (!eventId) return null;
  if (!Number.isFinite(singleQty) || !Number.isFinite(coupleQty)) return null;
  if (singleQty < 0 || coupleQty < 0 || singleQty + coupleQty < 1) return null;
  if (singleQty > 10 || coupleQty > 10) return null;
  return { eventId, singleQty, coupleQty };
}

export function cartTicketCount(cart: CartSelection) {
  return cart.singleQty + cart.coupleQty;
}

export function cartPrice(cart: CartSelection, catalog: CatalogEvent[] = EVENTS) {
  const singleUnit =
    cart.eventId === "weekend"
      ? bothEventsPriceFrom(catalog, "single")
      : getEvent(cart.eventId, catalog)?.singlePrice || 0;
  const coupleUnit =
    cart.eventId === "weekend"
      ? bothEventsPriceFrom(catalog, "couple")
      : getEvent(cart.eventId, catalog)?.couplePrice || 0;
  return singleUnit * cart.singleQty + coupleUnit * cart.coupleQty;
}

export function cartLabel(cart: CartSelection, catalog: CatalogEvent[] = EVENTS) {
  const bits: string[] = [];
  if (cart.singleQty > 0) {
    bits.push(`${cart.singleQty}× ${ticketLabel(ticketOptionId(cart.eventId, "single"), catalog)}`);
  }
  if (cart.coupleQty > 0) {
    bits.push(`${cart.coupleQty}× ${ticketLabel(ticketOptionId(cart.eventId, "couple"), catalog)}`);
  }
  return bits.join(" + ") || "Tickets";
}

export function getEvent(id: string, catalog: CatalogEvent[] = EVENTS) {
  return catalog.find((e) => e.id === id) ?? null;
}

export function parseTicketOption(id: string): {
  eventId: string;
  mode: TicketMode;
} {
  if (id === "weekend" || id === "weekend_couple") {
    return { eventId: "weekend", mode: id.endsWith("_couple") ? "couple" : "single" };
  }
  if (id.endsWith("_couple")) {
    return { eventId: id.slice(0, -"_couple".length), mode: "couple" };
  }
  return { eventId: id, mode: "single" };
}

export function ticketOptionId(eventId: string, mode: TicketMode) {
  if (eventId === "weekend") return mode === "couple" ? "weekend_couple" : "weekend";
  return mode === "couple" ? `${eventId}_couple` : eventId;
}

export const DONATION_TICKET_TYPE = "donation" as const;

export function isDonationOrder(ticketType: string) {
  return ticketType === DONATION_TICKET_TYPE;
}

export function ticketLabel(id: string, catalog: CatalogEvent[] = EVENTS) {
  const { eventId, mode } = parseTicketOption(id);
  if (eventId === "weekend") {
    return mode === "couple" ? "Both events · Couple" : "Both events · Single";
  }
  const name = getEvent(eventId, catalog)?.name || eventId;
  return mode === "couple" ? `${name} · Couple` : `${name} · Single`;
}

export function orderLabel(ticketType: string, catalog: CatalogEvent[] = EVENTS) {
  if (isDonationOrder(ticketType)) return "Meal donation";
  const cart = parseCart(ticketType);
  if (cart) return cartLabel(cart, catalog);
  return ticketLabel(ticketType, catalog);
}

export function ticketPrice(id: string, catalog: CatalogEvent[] = EVENTS) {
  const cart = parseCart(id);
  if (cart) return cartPrice(cart, catalog);
  const { eventId, mode } = parseTicketOption(id);
  if (eventId === "weekend") return bothEventsPriceFrom(catalog, mode);
  const e = getEvent(eventId, catalog);
  if (!e) return 0;
  return mode === "couple" ? e.couplePrice : e.singlePrice;
}

/** True when this ticket key belongs to a live catalog event or the both-nights bundle. */
export function catalogHasTicket(id: string, catalog: CatalogEvent[]) {
  const cart = parseCart(id);
  const eventId = cart ? cart.eventId : parseTicketOption(id).eventId;
  if (eventId === "weekend") return catalog.length >= 2;
  return Boolean(getEvent(eventId, catalog));
}

/** Server-side list total. Null when the ticket is not in the live catalog. */
export function orderListAmount(
  ticketType: string,
  quantity: number,
  catalog: CatalogEvent[],
) {
  if (!catalogHasTicket(ticketType, catalog)) return null;
  const cart = parseCart(ticketType);
  if (cart) return ticketPrice(ticketType, catalog);
  return ticketPrice(ticketType, catalog) * quantity;
}

/** Legacy hardcoded ids still valid; also any `{slug}` / `{slug}_couple` / cart mix. */
export function isTicketOptionId(v: unknown): v is string {
  if (typeof v !== "string" || !v) return false;
  if (v === "donation") return false;
  if (parseCart(v)) return true;
  if (v === "weekend" || v === "weekend_couple") return true;
  if (/^[a-z0-9][a-z0-9_-]{0,47}$/i.test(v)) return true;
  if (/^[a-z0-9][a-z0-9_-]{0,40}_couple$/i.test(v)) return true;
  return false;
}
