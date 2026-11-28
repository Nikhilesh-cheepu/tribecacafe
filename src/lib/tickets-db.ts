import { randomUUID } from "crypto";
import { db } from "@/prisma/db";
import { buildTicketCode, ticketVerifyUrl } from "@/lib/qr";
import {
  COUPLE_NOTE,
  parseTicketOption,
  ticketLabel,
  ticketPrice,
  type TicketOptionId,
} from "@/lib/tickets";

export type OrderStatus =
  | "pending_review"
  | "pay_at_venue"
  | "paid"
  | "rejected"
  | "pending";

/** Reserve seat — guest pays cash/UPI at the cafe. Always stores phone. */
export async function createVenueBooking(input: {
  ticketType: TicketOptionId;
  whatsapp: string;
  clerkUserId: string;
  quantity?: number;
}) {
  const quantity = input.quantity ?? 1;
  const amountPaise = ticketPrice(input.ticketType) * 100 * quantity;
  const orderId = randomUUID();
  const parsed = parseTicketOption(input.ticketType);
  const note =
    parsed.mode === "couple"
      ? `Pay at venue · Couple · ${COUPLE_NOTE}`
      : "Pay at Tribeca Cafe venue";

  await db.orm.public.Order.create({
    id: orderId,
    clerkUserId: input.clerkUserId,
    whatsapp: input.whatsapp,
    phone: input.whatsapp,
    ticketType: input.ticketType,
    quantity,
    amountPaise,
    status: "pay_at_venue",
    cashfreeOrderId: `venue_${Date.now()}`,
    paymentNote: note,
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
    status: "pay_at_venue" as const,
  };
}

export async function createPendingUpiOrder(input: {
  ticketType: TicketOptionId;
  whatsapp: string;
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
      eventLabel: ticketLabel(order.ticketType as TicketOptionId),
      alreadyIssued: true,
    };
  }

  const codes: string[] = [];
  for (let i = 0; i < order.quantity; i++) {
    const code = buildTicketCode();
    const qrPayload = ticketVerifyUrl(code);
    await db.orm.public.Ticket.create({
      id: randomUUID(),
      orderId: order.id,
      code,
      eventKey: order.ticketType,
      whatsapp: order.whatsapp,
      qrPayload,
      checkedIn: false,
    });
    codes.push(code);
  }

  await db.orm.public.Order.where({ id: orderId }).update({ status: "paid" });

  return {
    ok: true as const,
    orderId,
    codes,
    eventLabel: ticketLabel(order.ticketType as TicketOptionId),
    whatsapp: order.whatsapp,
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
  ticketType: TicketOptionId;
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
      eventLabel: ticketLabel(ticket.eventKey as TicketOptionId),
      whatsapp: ticket.whatsapp,
    };
  }
  await db.orm.public.Order.where({ id: order.id }).update({ status: "paid" });
  return {
    ok: true as const,
    alreadyPaid: false,
    amount: order.amountPaise / 100,
    eventLabel: ticketLabel(ticket.eventKey as TicketOptionId),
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

export async function ticketsForClerkUser(clerkUserId: string) {
  const orders = await db.orm.public.Order.where({ clerkUserId }).all();
  const rows: Array<{
    kind: "ticket" | "pending" | "rejected";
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
    const label = ticketLabel(order.ticketType as TicketOptionId);
    if (order.status === "pending_review") {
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
      rows.push({
        kind: "rejected",
        orderId: order.id,
        eventLabel: label,
        status: order.status,
        amountPaise: order.amountPaise,
        utr: order.utr,
        createdAt: order.createdAt,
      });
      continue;
    }
    const tix = await db.orm.public.Ticket.where({ orderId: order.id }).all();
    for (const t of tix) {
      rows.push({
        kind: "ticket",
        orderId: order.id,
        code: t.code,
        eventLabel: label,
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
