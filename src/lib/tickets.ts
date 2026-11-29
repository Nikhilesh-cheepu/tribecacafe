export type EventId = "folk" | "sundowner";
export type TicketMode = "single" | "couple";
/** Stored order/ticket keys */
export type TicketOptionId =
  | EventId
  | "folk_couple"
  | "sundowner_couple"
  | "weekend"
  | "weekend_couple";

export type EventTicket = {
  id: EventId;
  name: string;
  day: string;
  date: string;
  singlePrice: number;
  couplePrice: number;
  blurb: string;
  accent: string;
  flyerGradient: string;
};

export const EVENTS: EventTicket[] = [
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
  },
];

/** ₹100 off when booking both events */
export const BOTH_EVENTS_SAVE = 100;

export function bothEventsPrice(mode: TicketMode) {
  const sum = EVENTS.reduce(
    (acc, e) => acc + (mode === "couple" ? e.couplePrice : e.singlePrice),
    0,
  );
  return sum - BOTH_EVENTS_SAVE;
}

export const WEEKEND = {
  id: "weekend" as const,
  name: "Both events",
  get price() {
    return bothEventsPrice("single");
  },
  days: "Sat + Sun",
};

export const COUPLE_NOTE = "1 male + 1 female only";

export function getEvent(id: EventId) {
  return EVENTS.find((e) => e.id === id)!;
}

export function parseTicketOption(id: TicketOptionId): {
  eventId: EventId | "weekend";
  mode: TicketMode;
} {
  if (id === "weekend") return { eventId: "weekend", mode: "single" };
  if (id === "weekend_couple") return { eventId: "weekend", mode: "couple" };
  if (id === "folk_couple") return { eventId: "folk", mode: "couple" };
  if (id === "sundowner_couple") return { eventId: "sundowner", mode: "couple" };
  return { eventId: id, mode: "single" };
}

export function ticketOptionId(
  eventId: EventId | "weekend",
  mode: TicketMode,
): TicketOptionId {
  if (eventId === "weekend") return mode === "couple" ? "weekend_couple" : "weekend";
  if (mode === "couple") return eventId === "folk" ? "folk_couple" : "sundowner_couple";
  return eventId;
}

export const DONATION_TICKET_TYPE = "donation" as const;

export function isDonationOrder(ticketType: string) {
  return ticketType === DONATION_TICKET_TYPE;
}

export function ticketLabel(id: TicketOptionId) {
  const { eventId, mode } = parseTicketOption(id);
  if (eventId === "weekend") {
    return mode === "couple" ? "Both events · Couple" : "Both events · Single";
  }
  const name = getEvent(eventId).name;
  return mode === "couple" ? `${name} · Couple` : `${name} · Single`;
}

export function orderLabel(ticketType: string) {
  if (isDonationOrder(ticketType)) return "Meal donation";
  if (isTicketOptionId(ticketType)) return ticketLabel(ticketType);
  return ticketType;
}

export function ticketPrice(id: TicketOptionId) {
  const { eventId, mode } = parseTicketOption(id);
  if (eventId === "weekend") return bothEventsPrice(mode);
  const e = getEvent(eventId);
  return mode === "couple" ? e.couplePrice : e.singlePrice;
}

export function isTicketOptionId(v: unknown): v is TicketOptionId {
  return (
    v === "folk" ||
    v === "sundowner" ||
    v === "folk_couple" ||
    v === "sundowner_couple" ||
    v === "weekend" ||
    v === "weekend_couple"
  );
}
