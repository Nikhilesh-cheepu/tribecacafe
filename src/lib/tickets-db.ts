import { randomUUID } from "crypto";
import { db } from "@/prisma/db";
import { buildTicketCode, ticketVerifyUrl } from "@/lib/qr";

function guestNameOnOrder(name: string) {
  const t = name.trim();
  return t.length ? t : null;
}

function ticketContactFields(input: {
  whatsapp: string | null | undefined;
  holderName?: string | null;
}) {
  return {
    whatsapp: input.whatsapp ?? null,
    holderName: input.holderName?.trim() || null,
  };
}

function holderNameFromPendingOrder(order: {
  paymentNote?: string | null;
  tickets?: Array<{ holderName?: string | null }>;
}): string | null {
  const fromTix = order.tickets?.find((t) => t.holderName)?.holderName;
  if (fromTix?.trim()) return fromTix.trim();
  const note = order.paymentNote?.trim();
  if (note && note.length >= 2) return note;
  return null;
}
import {
  DONATION_TICKET_TYPE,
  isDonationOrder,
  isTicketOptionId,
  orderLabel,
  parseCart,
  parseTicketOption,
  ticketLabel,
  ticketOptionId,
  ticketPrice,
} from "@/lib/tickets";

export type OrderStatus =
  | "pending_review"
  | "pay_at_venue"
  | "paid"
  | "rejected"
  | "pending";

/** Create unpaid online order — tickets issued after Cashfree confirms PAID. */
export async function createCashfreePendingOrder(input: {
  ticketType: string;
  whatsapp: string;
  holderName: string;
  clerkUserId: string;
  quantity?: number;
  cashfreeOrderId: string;
  amountPaise?: number;
  eventLabel?: string;
}) {
  const quantity = input.quantity ?? 1;
  const amountPaise =
    input.amountPaise ?? ticketPrice(input.ticketType) * 100 * quantity;
  const orderId = randomUUID();

  await db.orm.public.Order.create({
    id: orderId,
    clerkUserId: input.clerkUserId,
    whatsapp: input.whatsapp,
    phone: input.whatsapp,
    ticketType: input.ticketType,
    quantity,
    amountPaise,
    status: "pending",
    cashfreeOrderId: input.cashfreeOrderId,
    paymentNote: guestNameOnOrder(input.holderName),
  });

  return {
    orderId,
    cashfreeOrderId: input.cashfreeOrderId,
    eventLabel: input.eventLabel ?? orderLabel(input.ticketType),
    amount: amountPaise / 100,
    status: "pending" as const,
  };
}

/** Create unpaid donation — no ticket QR, any amount. */
export async function createCashfreeDonationOrder(input: {
  amountRupees: number;
  whatsapp: string;
  clerkUserId: string;
  cashfreeOrderId: string;
}) {
  const amountPaise = Math.round(input.amountRupees * 100);
  const orderId = randomUUID();

  await db.orm.public.Order.create({
    id: orderId,
    clerkUserId: input.clerkUserId,
    whatsapp: input.whatsapp,
    phone: input.whatsapp,
    ticketType: DONATION_TICKET_TYPE,
    quantity: 1,
    amountPaise,
    status: "pending",
    cashfreeOrderId: input.cashfreeOrderId,
  });

  return {
    orderId,
    cashfreeOrderId: input.cashfreeOrderId,
    eventLabel: orderLabel(DONATION_TICKET_TYPE),
    amount: amountPaise / 100,
    status: "pending" as const,
  };
}

/** Mark Cashfree order paid and issue QR tickets (idempotent). Donations skip tickets. */
export async function fulfillCashfreePaidOrder(input: {
  cashfreeOrderId: string;
  cashfreePaymentId?: string | null;
}) {
  const order = await db.orm.public.Order.where({
    cashfreeOrderId: input.cashfreeOrderId,
  }).first();
  if (!order) return { ok: false as const, error: "Order not found" };

  const label = orderLabel(order.ticketType);
  const donation = isDonationOrder(order.ticketType);

  if (donation) {
    if (order.status === "paid") {
      return {
        ok: true as const,
        alreadyPaid: true,
        orderId: order.id,
        codes: [] as string[],
        eventLabel: label,
        amount: order.amountPaise / 100,
        donation: true as const,
      };
    }
    await db.orm.public.Order.where({ id: order.id }).update({
      status: "paid",
      cashfreePaymentId: input.cashfreePaymentId ?? order.cashfreePaymentId ?? null,
    });
    return {
      ok: true as const,
      alreadyPaid: false,
      orderId: order.id,
      codes: [] as string[],
      eventLabel: label,
      amount: order.amountPaise / 100,
      donation: true as const,
    };
  }

  const existing = await db.orm.public.Ticket.where({ orderId: order.id }).all();
  if (order.status === "paid" && existing.length > 0) {
    return {
      ok: true as const,
      alreadyPaid: true,
      orderId: order.id,
      codes: existing.map((t) => t.code),
      eventLabel: label,
      amount: order.amountPaise / 100,
      donation: false as const,
    };
  }

  const codes: string[] = existing.map((t) => t.code);
  if (existing.length === 0) {
    const cart = parseCart(order.ticketType);
    const keys: string[] = [];
    if (cart) {
      for (let i = 0; i < cart.singleQty; i++) keys.push(ticketOptionId(cart.eventId, "single"));
      for (let i = 0; i < cart.coupleQty; i++) keys.push(ticketOptionId(cart.eventId, "couple"));
    } else {
      for (let i = 0; i < order.quantity; i++) keys.push(order.ticketType);
    }
    const holderName = holderNameFromPendingOrder({
      paymentNote: order.paymentNote,
      tickets: existing,
    });
    for (const eventKey of keys) {
      const code = buildTicketCode();
      const qrPayload = ticketVerifyUrl(code);
      await db.orm.public.Ticket.create({
        id: randomUUID(),
        orderId: order.id,
        code,
        eventKey,
        qrPayload,
        checkedIn: false,
        ...ticketContactFields({ whatsapp: order.whatsapp, holderName }),
      });
      codes.push(code);
    }
  }

  await db.orm.public.Order.where({ id: order.id }).update({
    status: "paid",
    cashfreePaymentId: input.cashfreePaymentId ?? order.cashfreePaymentId ?? null,
  });

  return {
    ok: true as const,
    alreadyPaid: false,
    orderId: order.id,
    codes,
    eventLabel: label,
    amount: order.amountPaise / 100,
    donation: false as const,
  };
}

function ticketKeysForOrder(ticketType: string, quantity: number) {
  const cart = parseCart(ticketType);
  const keys: string[] = [];
  if (cart) {
    for (let i = 0; i < cart.singleQty; i++) keys.push(ticketOptionId(cart.eventId, "single"));
    for (let i = 0; i < cart.coupleQty; i++) keys.push(ticketOptionId(cart.eventId, "couple"));
  } else {
    for (let i = 0; i < quantity; i++) keys.push(ticketType);
  }
  return keys;
}

/** Issue QR tickets immediately for a zero-cost booking. No payment gateway. */
export async function createFreeTicketOrder(input: {
  ticketType: string;
  whatsapp: string;
  holderName: string;
  clerkUserId: string;
  quantity?: number;
  eventLabel?: string;
}) {
  const quantity = input.quantity ?? 1;
  const orderId = randomUUID();
  const freeRef = `free_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  await db.orm.public.Order.create({
    id: orderId,
    clerkUserId: input.clerkUserId,
    whatsapp: input.whatsapp,
    phone: input.whatsapp,
    ticketType: input.ticketType,
    quantity,
    amountPaise: 0,
    status: "paid",
    cashfreeOrderId: freeRef,
    paymentNote: guestNameOnOrder(input.holderName),
  });

  const codes: string[] = [];
  for (const eventKey of ticketKeysForOrder(input.ticketType, quantity)) {
    const code = buildTicketCode();
    const qrPayload = ticketVerifyUrl(code);
    await db.orm.public.Ticket.create({
      id: randomUUID(),
      orderId,
      code,
      eventKey,
      qrPayload,
      checkedIn: false,
      ...ticketContactFields({
        whatsapp: input.whatsapp,
        holderName: input.holderName,
      }),
    });
    codes.push(code);
  }

  return {
    orderId,
    codes,
    eventLabel: input.eventLabel ?? orderLabel(input.ticketType),
    amount: 0,
    status: "paid" as const,
  };
}

/** Reserve seat — guest pays cash/UPI at the cafe. Always stores phone. */
export async function createVenueBooking(input: {
  ticketType: string;
  whatsapp: string;
  holderName: string;
  clerkUserId: string;
  quantity?: number;
  /** Override charged amount (e.g. admin ₹1). */
  amountPaise?: number;
}) {
  const quantity = input.quantity ?? 1;
  const cart = parseCart(input.ticketType);
  const listPaise = cart
    ? ticketPrice(input.ticketType) * 100
    : ticketPrice(input.ticketType) * 100 * quantity;
  const amountPaise = input.amountPaise ?? listPaise;
  const orderId = randomUUID();
  const parsed = parseTicketOption(input.ticketType);
  const venueRef =
    parsed.mode === "couple"
      ? `venue_couple_${Date.now()}`
      : `venue_${Date.now()}`;

  // Avoid paymentNote — some runtimes/contracts reject that field even if DB has it.
  await db.orm.public.Order.create({
    id: orderId,
    clerkUserId: input.clerkUserId,
    whatsapp: input.whatsapp,
    phone: input.whatsapp,
    ticketType: input.ticketType,
    quantity,
    amountPaise,
    status: "pay_at_venue",
    cashfreeOrderId: venueRef,
  });

  const codes: string[] = [];
  for (let i = 0; i < quantity; i++) {
    const code = buildTicketCode();
    const qrPayload = ticketVerifyUrl(code);
    await db.orm.public.Ticket.create({
      id: randomUUID(),
      orderId,
      code,
      eventKey: input.ticketType,
      qrPayload,
      checkedIn: false,
      ...ticketContactFields({
        whatsapp: input.whatsapp,
        holderName: input.holderName,
      }),
    });
    codes.push(code);
  }

  return {
    orderId,
    codes,
    eventLabel: ticketLabel(input.ticketType),
    amount: amountPaise / 100,
    status: "pay_at_venue" as const,
  };
}

export async function createPendingUpiOrder(input: {
  ticketType: string;
  whatsapp: string;
  holderName: string;
  clerkUserId: string;
  quantity?: number;
  utr: string;
  paymentProofUrl?: string | null;
  paymentNote?: string | null;
}) {
  const quantity = input.quantity ?? 1;
  const amountPaise = ticketPrice(input.ticketType) * 100 * quantity;
  const orderId = randomUUID();
  const ref = `upi_${Date.now()}_${input.utr.slice(-6)}`;

  await db.orm.public.Order.create({
    id: orderId,
    clerkUserId: input.clerkUserId,
    whatsapp: input.whatsapp,
    phone: input.whatsapp,
    ticketType: input.ticketType,
    quantity,
    amountPaise,
    status: "pending_review",
    cashfreeOrderId: ref,
    utr: input.utr,
    paymentProofUrl: input.paymentProofUrl ?? null,
    paymentNote: input.paymentNote ?? null,
  });

  for (let i = 0; i < quantity; i++) {
    const code = buildTicketCode();
    const qrPayload = ticketVerifyUrl(code);
    await db.orm.public.Ticket.create({
      id: randomUUID(),
      orderId,
      code,
      eventKey: input.ticketType,
      qrPayload,
      checkedIn: false,
      ...ticketContactFields({
        whatsapp: input.whatsapp,
        holderName: input.holderName,
      }),
    });
  }

  return {
    orderId,
    eventLabel: ticketLabel(input.ticketType),
    amount: amountPaise / 100,
    status: "pending_review" as const,
  };
}

export async function listPendingOrders() {
  const all = await db.orm.public.Order.where({ status: "pending_review" }).all();
  return all.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export type VenueBookingRow = {
  id: string;
  ticketType: string;
  eventLabel: string;
  amountRupees: number;
  status: string;
  whatsapp: string | null;
  holderName: string | null;
  codes: string[];
  createdAt: Date;
  paid: boolean;
};

/** Pay-at-venue holds + door-paid venue bookings (cashfreeOrderId still venue_*). */
export async function listVenueBookings(): Promise<VenueBookingRow[]> {
  const all = await db.orm.public.Order.all();
  const venueish = all.filter((o) => {
    if (isDonationOrder(o.ticketType)) return false;
    if (o.status === "pay_at_venue") return true;
    if (
      o.status === "paid" &&
      typeof o.cashfreeOrderId === "string" &&
      o.cashfreeOrderId.startsWith("venue_")
    ) {
      return true;
    }
    return false;
  });

  const rows: VenueBookingRow[] = [];
  for (const order of venueish) {
    const tix = await db.orm.public.Ticket.where({ orderId: order.id }).all();
    rows.push({
      id: order.id,
      ticketType: order.ticketType,
      eventLabel: orderLabel(order.ticketType),
      amountRupees: order.amountPaise / 100,
      status: order.status,
      whatsapp: order.whatsapp ?? order.phone ?? null,
      holderName: tix.find((t) => t.holderName)?.holderName?.trim() || null,
      codes: tix.map((t) => t.code),
      createdAt: order.createdAt,
      paid: order.status === "paid",
    });
  }

  return rows.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function getOrderById(orderId: string) {
  return db.orm.public.Order.where({ id: orderId }).first();
}

/** Mark a whole venue order paid (all tickets under it). */
export async function markOrderPaid(orderId: string) {
  const order = await db.orm.public.Order.where({ id: orderId }).first();
  if (!order) return { ok: false as const, error: "Order not found" };
  if (order.status === "paid") {
    const tix = await db.orm.public.Ticket.where({ orderId }).all();
    return {
      ok: true as const,
      alreadyPaid: true,
      orderId,
      codes: tix.map((t) => t.code),
      eventLabel: orderLabel(order.ticketType),
      whatsapp: order.whatsapp ?? order.phone ?? null,
      amountRupees: order.amountPaise / 100,
    };
  }
  if (order.status !== "pay_at_venue" && order.status !== "pending_review") {
    return { ok: false as const, error: `Order is ${order.status}` };
  }
  await db.orm.public.Order.where({ id: orderId }).update({ status: "paid" });
  const tix = await db.orm.public.Ticket.where({ orderId }).all();
  return {
    ok: true as const,
    alreadyPaid: false,
    orderId,
    codes: tix.map((t) => t.code),
    eventLabel: orderLabel(order.ticketType),
    whatsapp: order.whatsapp ?? order.phone ?? null,
    amountRupees: order.amountPaise / 100,
  };
}

/** Attach a real Cashfree order id to an unpaid venue hold (for online pay link). */
export async function attachCashfreeToVenueOrder(
  orderId: string,
  cashfreeOrderId: string,
) {
  const order = await db.orm.public.Order.where({ id: orderId }).first();
  if (!order) return { ok: false as const, error: "Order not found" };
  if (order.status === "paid") {
    return { ok: false as const, error: "Already paid" };
  }
  if (order.status !== "pay_at_venue") {
    return { ok: false as const, error: `Order is ${order.status}` };
  }
  await db.orm.public.Order.where({ id: orderId }).update({
    cashfreeOrderId,
  });
  return {
    ok: true as const,
    order,
    amountRupees: order.amountPaise / 100,
  };
}

export async function approvePendingOrder(orderId: string) {
  const order = await db.orm.public.Order.where({ id: orderId }).first();
  if (!order) return { ok: false as const, error: "Order not found" };
  if (order.status !== "pending_review") {
    return { ok: false as const, error: `Order is ${order.status}, not pending` };
  }

  const existing = await db.orm.public.Ticket.where({ orderId }).all();
  if (existing.length > 0) {
    await db.orm.public.Order.where({ id: orderId }).update({ status: "paid" });
    return {
      ok: true as const,
      orderId,
      codes: existing.map((t) => t.code),
      eventLabel: ticketLabel(order.ticketType ),
      alreadyIssued: true,
    };
  }

  const holderName = existing.find((t) => t.holderName)?.holderName?.trim() || null;
  const codes: string[] = [];
  for (let i = 0; i < order.quantity; i++) {
    const code = buildTicketCode();
    const qrPayload = ticketVerifyUrl(code);
    await db.orm.public.Ticket.create({
      id: randomUUID(),
      orderId: order.id,
      code,
      eventKey: order.ticketType,
      qrPayload,
      checkedIn: false,
      ...ticketContactFields({ whatsapp: order.whatsapp, holderName }),
    });
    codes.push(code);
  }

  await db.orm.public.Order.where({ id: orderId }).update({ status: "paid" });

  return {
    ok: true as const,
    orderId,
    codes,
    eventLabel: ticketLabel(order.ticketType ),
    whatsapp: order.whatsapp,
    holderName,
    alreadyIssued: false,
  };
}

export async function rejectPendingOrder(orderId: string) {
  const order = await db.orm.public.Order.where({ id: orderId }).first();
  if (!order) return { ok: false as const, error: "Order not found" };
  if (order.status !== "pending_review") {
    return { ok: false as const, error: `Order is ${order.status}` };
  }
  await db.orm.public.Order.where({ id: orderId }).update({ status: "rejected" });
  return { ok: true as const, orderId };
}

/** @deprecated Prefer createPendingUpiOrder + approvePendingOrder */
export async function issuePaidTicket(input: {
  ticketType: string;
  whatsapp: string;
  clerkUserId?: string | null;
  quantity?: number;
  paymentRef?: string;
}) {
  const quantity = input.quantity ?? 1;
  const amountPaise = ticketPrice(input.ticketType) * 100 * quantity;
  const orderId = randomUUID();

  await db.orm.public.Order.create({
    id: orderId,
    clerkUserId: input.clerkUserId ?? null,
    whatsapp: input.whatsapp,
    phone: input.whatsapp,
    ticketType: input.ticketType,
    quantity,
    amountPaise,
    status: "paid",
    cashfreeOrderId: input.paymentRef ?? `demo_${Date.now()}`,
  });

  const codes: string[] = [];
  for (let i = 0; i < quantity; i++) {
    const code = buildTicketCode();
    const qrPayload = ticketVerifyUrl(code);
    await db.orm.public.Ticket.create({
      id: randomUUID(),
      orderId,
      code,
      eventKey: input.ticketType,
      whatsapp: input.whatsapp,
      qrPayload,
      checkedIn: false,
    });
    codes.push(code);
  }

  return {
    orderId,
    codes,
    eventLabel: ticketLabel(input.ticketType),
    amount: amountPaise / 100,
  };
}

export async function findTicketByCode(code: string) {
  return db.orm.public.Ticket.where({ code }).first();
}

export async function findTicketWithOrder(code: string) {
  const ticket = await findTicketByCode(code);
  if (!ticket) return null;
  const order = await db.orm.public.Order.where({ id: ticket.orderId }).first();
  return { ticket, order };
}

/** Admin: mark venue payment collected (required before check-in) */
export async function markPaymentDone(code: string) {
  const row = await findTicketWithOrder(code);
  if (!row) return { ok: false as const, error: "Ticket not found" };
  const { ticket, order } = row;
  if (!order) return { ok: false as const, error: "Order missing" };
  if (order.status === "paid") {
    return {
      ok: true as const,
      alreadyPaid: true,
      amount: order.amountPaise / 100,
      eventLabel: ticketLabel(ticket.eventKey ),
      whatsapp: ticket.whatsapp,
    };
  }
  await db.orm.public.Order.where({ id: order.id }).update({ status: "paid" });
  return {
    ok: true as const,
    alreadyPaid: false,
    amount: order.amountPaise / 100,
    eventLabel: ticketLabel(ticket.eventKey ),
    whatsapp: ticket.whatsapp,
  };
}

export async function checkInTicket(code: string) {
  const row = await findTicketWithOrder(code);
  if (!row) return { ok: false as const, error: "Ticket not found" };
  const { ticket, order } = row;
  if (ticket.checkedIn) {
    return { ok: false as const, error: "Already checked in", ticket };
  }
  if (order?.status === "rejected") {
    return { ok: false as const, error: "Ticket was rejected at door", ticket };
  }
  if (!order || order.status !== "paid") {
    return {
      ok: false as const,
      error: "Payment pending — mark payment done first",
      ticket,
      paymentPending: true,
      amountDue: (order?.amountPaise ?? 0) / 100,
    };
  }

  await db.orm.public.Ticket.where({ id: ticket.id }).update({
    checkedIn: true,
    checkedInAt: new Date(),
  });

  return {
    ok: true as const,
    ticket: { ...ticket, checkedIn: true, checkedInAt: new Date() },
  };
}

/** Door reject — burns QR, stores reason on the order. */
export async function rejectDoorTicket(code: string, reason: string) {
  const row = await findTicketWithOrder(code);
  if (!row) return { ok: false as const, error: "Ticket not found" };
  const { ticket, order } = row;
  if (ticket.checkedIn) {
    return { ok: false as const, error: "Already checked in / closed", ticket };
  }
  if (order?.status === "rejected") {
    return { ok: false as const, error: "Already rejected", ticket };
  }
  const note = `Door reject: ${reason.trim().slice(0, 280)}`;
  if (order) {
    await db.orm.public.Order.where({ id: order.id }).update({
      status: "rejected",
      paymentNote: note,
    });
  }
  await db.orm.public.Ticket.where({ id: ticket.id }).update({
    checkedIn: true,
    checkedInAt: new Date(),
  });
  return {
    ok: true as const,
    ticket: { ...ticket, checkedIn: true, checkedInAt: new Date() },
    reason: reason.trim(),
    eventLabel: ticketLabel(ticket.eventKey),
    whatsapp: ticket.whatsapp,
  };
}

export async function ticketsForClerkUser(clerkUserId: string) {
  const orders = await db.orm.public.Order.where({ clerkUserId }).all();
  const rows: Array<{
    kind: "ticket" | "pending" | "rejected" | "donation";
    orderId: string;
    code?: string;
    eventLabel: string;
    checkedIn?: boolean;
    qrPayload?: string;
    status: string;
    amountPaise: number;
    utr?: string | null;
    paymentProofUrl?: string | null;
    createdAt: Date;
  }> = [];

  for (const order of orders) {
    const label = orderLabel(order.ticketType);
    const donation = isDonationOrder(order.ticketType);

    if (donation) {
      rows.push({
        kind: order.status === "paid" ? "donation" : "pending",
        orderId: order.id,
        eventLabel: label,
        status: order.status,
        amountPaise: order.amountPaise,
        createdAt: order.createdAt,
      });
      continue;
    }

    if (order.status === "pending_review" || order.status === "pending") {
      rows.push({
        kind: "pending",
        orderId: order.id,
        eventLabel: label,
        status: order.status,
        amountPaise: order.amountPaise,
        utr: order.utr,
        paymentProofUrl: order.paymentProofUrl,
        createdAt: order.createdAt,
      });
      continue;
    }
    if (order.status === "rejected") {
      const rejectedTix = await db.orm.public.Ticket.where({ orderId: order.id }).all();
      if (rejectedTix.length) {
        for (const t of rejectedTix) {
          rows.push({
            kind: "rejected",
            orderId: order.id,
            code: t.code,
            eventLabel: isTicketOptionId(order.ticketType)
              ? ticketLabel(order.ticketType)
              : label,
            checkedIn: t.checkedIn,
            status: "rejected",
            amountPaise: order.amountPaise,
            utr: order.utr,
            createdAt: order.createdAt,
          });
        }
      } else {
        rows.push({
          kind: "rejected",
          orderId: order.id,
          eventLabel: label,
          status: order.status,
          amountPaise: order.amountPaise,
          utr: order.utr,
          createdAt: order.createdAt,
        });
      }
      continue;
    }
    const tix = await db.orm.public.Ticket.where({ orderId: order.id }).all();
    for (const t of tix) {
      rows.push({
        kind: "ticket",
        orderId: order.id,
        code: t.code,
        eventLabel: isTicketOptionId(order.ticketType)
          ? ticketLabel(order.ticketType)
          : label,
        checkedIn: t.checkedIn,
        qrPayload: t.qrPayload,
        status: order.status,
        amountPaise: order.amountPaise,
        createdAt: order.createdAt,
      });
    }
  }

  return rows.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function orderEventBucket(ticketType: string): string {
  if (isDonationOrder(ticketType)) return "donation";
  const cart = parseCart(ticketType);
  if (cart) return cart.eventId;
  return parseTicketOption(ticketType).eventId;
}

function ticketGuests(eventKey: string): number {
  return parseTicketOption(eventKey).mode === "couple" ? 2 : 1;
}

export type SalesEventRow = {
  eventId: string;
  label: string;
  ticketsSold: number;
  guests: number;
  checkedIn: number;
  collectedRupees: number;
  awaitingRupees: number;
  awaitingTickets: number;
};

export type SalesRecentOrder = {
  id: string;
  eventLabel: string;
  amountRupees: number;
  status: string;
  quantity: number;
  whatsapp?: string | null;
  createdAt: string;
};

export type SalesStats = {
  collectedRupees: number;
  donationsRupees: number;
  paidOrders: number;
  ticketsSold: number;
  guests: number;
  checkedIn: number;
  awaitingPayment: {
    orders: number;
    tickets: number;
    rupees: number;
  };
  pendingOnline: {
    orders: number;
    rupees: number;
  };
  byEvent: SalesEventRow[];
  recentPaid: SalesRecentOrder[];
};

/** Admin dashboard: paid sales + outstanding venue / review amounts. */
export async function salesStats(): Promise<SalesStats> {
  const { listAllEvents } = await import("@/lib/events-db");
  const [orders, tickets, catalog] = await Promise.all([
    db.orm.public.Order.all(),
    db.orm.public.Ticket.all(),
    listAllEvents().catch(() => EVENTS_FALLBACK),
  ]);

  const orderById = new Map(orders.map((o) => [o.id, o]));
  const labelFor = (eventId: string) => {
    if (eventId === "donation") return "Meal donations";
    if (eventId === "weekend") return "Both events";
    return catalog.find((e) => e.id === eventId)?.name || eventId;
  };

  type Acc = {
    ticketsSold: number;
    guests: number;
    checkedIn: number;
    collectedPaise: number;
    awaitingPaise: number;
    awaitingTickets: number;
  };
  const byEvent = new Map<string, Acc>();
  function acc(id: string): Acc {
    let row = byEvent.get(id);
    if (!row) {
      row = {
        ticketsSold: 0,
        guests: 0,
        checkedIn: 0,
        collectedPaise: 0,
        awaitingPaise: 0,
        awaitingTickets: 0,
      };
      byEvent.set(id, row);
    }
    return row;
  }

  let collectedPaise = 0;
  let donationsPaise = 0;
  let paidOrders = 0;
  let awaitingOrders = 0;
  let awaitingPaise = 0;
  let awaitingTickets = 0;
  let pendingOnlineOrders = 0;
  let pendingOnlinePaise = 0;

  for (const order of orders) {
    const bucket = orderEventBucket(order.ticketType);
    if (order.status === "paid") {
      paidOrders += 1;
      if (isDonationOrder(order.ticketType)) {
        donationsPaise += order.amountPaise;
      } else {
        collectedPaise += order.amountPaise;
        acc(bucket).collectedPaise += order.amountPaise;
      }
    } else if (order.status === "pay_at_venue" || order.status === "pending_review") {
      awaitingOrders += 1;
      awaitingPaise += order.amountPaise;
      if (!isDonationOrder(order.ticketType)) {
        acc(bucket).awaitingPaise += order.amountPaise;
      }
    } else if (order.status === "pending") {
      pendingOnlineOrders += 1;
      pendingOnlinePaise += order.amountPaise;
    }
  }

  let ticketsSold = 0;
  let guests = 0;
  let checkedIn = 0;

  for (const t of tickets) {
    const order = orderById.get(t.orderId);
    if (!order) continue;
    if (isDonationOrder(order.ticketType)) continue;
    const bucket = orderEventBucket(t.eventKey.startsWith("cart:") ? order.ticketType : t.eventKey);
    const g = ticketGuests(t.eventKey);
    const rejected =
      order.status === "rejected" ||
      (typeof order.paymentNote === "string" &&
        order.paymentNote.startsWith("Door reject:"));

    if (order.status === "paid") {
      ticketsSold += 1;
      guests += g;
      const row = acc(bucket);
      row.ticketsSold += 1;
      row.guests += g;
      if (t.checkedIn && !rejected) {
        checkedIn += 1;
        row.checkedIn += 1;
      }
    } else if (order.status === "pay_at_venue" || order.status === "pending_review") {
      awaitingTickets += 1;
      acc(bucket).awaitingTickets += 1;
    }
  }

  const byEventRows: SalesEventRow[] = [...byEvent.entries()]
    .filter(([id]) => id !== "donation")
    .map(([eventId, row]) => ({
      eventId,
      label: labelFor(eventId),
      ticketsSold: row.ticketsSold,
      guests: row.guests,
      checkedIn: row.checkedIn,
      collectedRupees: row.collectedPaise / 100,
      awaitingRupees: row.awaitingPaise / 100,
      awaitingTickets: row.awaitingTickets,
    }))
    .sort(
      (a, b) =>
        b.collectedRupees - a.collectedRupees ||
        b.ticketsSold - a.ticketsSold ||
        a.label.localeCompare(b.label),
    );

  const recentPaid: SalesRecentOrder[] = orders
    .filter((o) => o.status === "paid" && !isDonationOrder(o.ticketType))
    .sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 25)
    .map((o) => ({
      id: o.id,
      eventLabel: orderLabel(o.ticketType),
      amountRupees: o.amountPaise / 100,
      status: o.status,
      quantity: o.quantity,
      whatsapp: o.whatsapp,
      createdAt:
        o.createdAt instanceof Date
          ? o.createdAt.toISOString()
          : String(o.createdAt),
    }));

  return {
    collectedRupees: collectedPaise / 100,
    donationsRupees: donationsPaise / 100,
    paidOrders,
    ticketsSold,
    guests,
    checkedIn,
    awaitingPayment: {
      orders: awaitingOrders,
      tickets: awaitingTickets,
      rupees: awaitingPaise / 100,
    },
    pendingOnline: {
      orders: pendingOnlineOrders,
      rupees: pendingOnlinePaise / 100,
    },
    byEvent: byEventRows,
    recentPaid,
  };
}

const EVENTS_FALLBACK = [
  { id: "folk", name: "Folk Night" },
  { id: "sundowner", name: "Sundowner" },
];
