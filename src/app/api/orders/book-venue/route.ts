import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/admin";
import { listLiveEvents } from "@/lib/events-db";
import {
  adminPayPrice,
  cartTicketCount,
  isTicketOptionId,
  parseCart,
  ticketPrice,
} from "@/lib/tickets";
import { createVenueBooking } from "@/lib/tickets-db";

function normalizeWa(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 10) return null;
  return digits.slice(-10);
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const ticketType = body?.ticketType;
  const wa = normalizeWa(String(body?.whatsapp || body?.phone || ""));

  if (!isTicketOptionId(ticketType) || !wa) {
    return NextResponse.json(
      { error: "Need ticket + WhatsApp number" },
      { status: 400 },
    );
  }

  try {
    const catalog = await listLiveEvents();
    const cart = parseCart(ticketType);
    const quantity = cart
      ? cartTicketCount(cart)
      : Number(body?.quantity ?? 1) || 1;
    const listAmount = cart
      ? ticketPrice(ticketType, catalog)
      : ticketPrice(ticketType, catalog) * quantity;
    const user = await currentUser();
    const admin = isAdminUser(
      user
        ? { id: user.id, publicMetadata: user.publicMetadata as Record<string, unknown> }
        : { id: userId },
    );
    const { payPrice } = adminPayPrice(listAmount, admin);

    const booked = await createVenueBooking({
      ticketType,
      whatsapp: wa,
      clerkUserId: userId,
      quantity,
      amountPaise: payPrice * 100,
    });

    return NextResponse.json({
      orderId: booked.orderId,
      code: booked.codes[0],
      codes: booked.codes,
      eventLabel: booked.eventLabel,
      amount: booked.amount,
      status: booked.status,
      adminDiscount: admin,
      message: "Saved. Pay at venue — status in My tickets.",
    });
  } catch (e) {
    console.error("[book-venue]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not book" },
      { status: 500 },
    );
  }
}
