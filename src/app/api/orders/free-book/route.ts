import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { listLiveEvents } from "@/lib/events-db";
import { normalizeGuestName, normalizeWa } from "@/lib/guest-contact";
import {
  cartTicketCount,
  isTicketOptionId,
  orderLabel,
  orderListAmount,
  parseCart,
} from "@/lib/tickets";
import { createFreeTicketOrder } from "@/lib/tickets-db";

/** Book a catalog ticket whose server price is ₹0. Paid tickets must use checkout. */
export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const ticketType = body?.ticketType;
  const wa = normalizeWa(String(body?.whatsapp || body?.phone || ""));
  const holderName = normalizeGuestName(body?.holderName ?? body?.name);
  const cart = typeof ticketType === "string" ? parseCart(ticketType) : null;
  const quantity = cart
    ? cartTicketCount(cart)
    : Number(body?.quantity ?? 1);

  if (
    !isTicketOptionId(ticketType) ||
    !Number.isFinite(quantity) ||
    quantity < 1 ||
    quantity > 20
  ) {
    return NextResponse.json({ error: "Invalid ticket" }, { status: 400 });
  }
  if (!wa) {
    return NextResponse.json({ error: "Need WhatsApp number" }, { status: 400 });
  }
  if (!holderName) {
    return NextResponse.json({ error: "Need your name" }, { status: 400 });
  }

  try {
    const catalog = await listLiveEvents();
    const listAmount = orderListAmount(ticketType, quantity, catalog);
    if (listAmount === null) {
      return NextResponse.json({ error: "Unknown ticket / event" }, { status: 400 });
    }
    if (listAmount !== 0) {
      return NextResponse.json(
        { error: "This ticket is not free" },
        { status: 400 },
      );
    }

    const booked = await createFreeTicketOrder({
      ticketType,
      whatsapp: wa,
      holderName,
      clerkUserId: userId,
      quantity,
      eventLabel: orderLabel(ticketType, catalog),
    });

    return NextResponse.json({
      orderId: booked.orderId,
      code: booked.codes[0],
      codes: booked.codes,
      eventLabel: booked.eventLabel,
      amount: 0,
      status: booked.status,
      free: true,
      message: "Free tickets booked.",
    });
  } catch (e) {
    console.error("[free-book]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not book free tickets" },
      { status: 500 },
    );
  }
}
