export type TicketOptionId = "folk" | "sundowner" | "weekend";

export type TicketOption = {
  id: TicketOptionId;
  name: string;
  day: string;
  date: string;
  price: number;
  blurb: string;
};

export const TICKETS: TicketOption[] = [
  {
    id: "folk",
    name: "Folk Night",
    day: "Saturday",
    date: "5 Dec 2026",
    price: 299,
    blurb: "Live folk energy. One night under Tribeca lights.",
  },
  {
    id: "sundowner",
    name: "Sundowner",
    day: "Sunday",
    date: "6 Dec 2026",
    price: 299,
    blurb: "Golden-hour pours. Soft close to the weekend.",
  },
  {
    id: "weekend",
    name: "Weekend Pass",
    day: "Sat + Sun",
    date: "5–6 Dec 2026",
    price: 499,
    blurb: "Both nights. Save ₹99. Full weekend access.",
  },
];

export function getTicket(id: TicketOptionId) {
  return TICKETS.find((t) => t.id === id)!;
}
