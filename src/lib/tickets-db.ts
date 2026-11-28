import { randomUUID } from "crypto";
import { db } from "@/prisma/db";
import { buildTicketCode, ticketVerifyUrl } from "@/lib/qr";
import { ticketLabel, ticketPrice, type TicketOptionId } from "@/lib/tickets";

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

export async function ticketsForClerkUser(clerkUserId: string) {
  const orders = await db.orm.public.Order.where({ clerkUserId }).all();
  const rows = [];
  for (const order of orders) {
    const tix = await db.orm.public.Ticket.where({ orderId: order.id }).all();
    for (const t of tix) {
      rows.push({
        ...t,
        ticketType: order.ticketType,
        status: order.status,
        amountPaise: order.amountPaise,
      });
    }
  }
  return rows;
}

export async function checkInTicket(code: string) {
  const ticket = await findTicketByCode(code);
  if (!ticket) return { ok: false as const, error: "Ticket not found" };
  if (ticket.checkedIn) {
    return { ok: false as const, error: "Already checked in", ticket };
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
