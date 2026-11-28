import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createVenueBooking } from "@/lib/tickets-db";
import { isTicketOptionId } from "@/lib/tickets";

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
    const booked = await createVenueBooking({
      ticketType,
      whatsapp: wa,
      clerkUserId: userId,
      quantity: Number(body?.quantity ?? 1) || 1,
    });

    return NextResponse.json({
      orderId: booked.orderId,
      code: booked.codes[0],
      codes: booked.codes,
      eventLabel: booked.eventLabel,
      amount: booked.amount,
      status: booked.status,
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
