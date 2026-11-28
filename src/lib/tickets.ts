export type EventId = "folk" | "sundowner";
export type TicketOptionId = EventId | "weekend";

export type EventTicket = {
  id: EventId;
  name: string;
  day: string;
  date: string;
  price: number;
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
    price: 299,
    blurb: "Live folk. Terrace loud. Kompally night one.",
    accent: "#EC407A",
    flyerGradient: "linear-gradient(160deg,#7CB342 0%,#000 45%,#EC407A 100%)",
  },
  {
    id: "sundowner",
    name: "Sundowner",
    day: "Sunday",
    date: "6 Dec",
    price: 299,
    blurb: "Sunset pours. Soft close. Night two.",
    accent: "#42A5F5",
    flyerGradient: "linear-gradient(160deg,#42A5F5 0%,#000 42%,#FFA726 100%)",
  },
];

export const WEEKEND = {
  id: "weekend" as const,
  name: "Weekend Pass",
  price: 499,
  days: "Sat + Sun",
};

export function getEvent(id: EventId) {
  return EVENTS.find((e) => e.id === id)!;
}

export function upsellAddAmount(singlePrice = 299, weekendPrice = WEEKEND.price) {
  return weekendPrice - singlePrice;
}

export function ticketLabel(id: TicketOptionId) {
  if (id === "weekend") return WEEKEND.name;
  return getEvent(id).name;
}

export function ticketPrice(id: TicketOptionId) {
  if (id === "weekend") return WEEKEND.price;
  return getEvent(id).price;
}
