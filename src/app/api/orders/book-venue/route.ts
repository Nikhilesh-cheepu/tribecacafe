import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { makeTicketQrDataUrl, ticketVerifyUrl } from "@/lib/qr";
import { createVenueBooking } from "@/lib/tickets-db";
import { selfSaveWhatsAppLink, ticketWhatsAppMessage } from "@/lib/whatsapp";
import type { TicketOptionId } from "@/lib/tickets";

function isTicketId(v: unknown): v is TicketOptionId {
  return v === "folk" || v === "sundowner" || v === "weekend";
}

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

  if (!isTicketId(ticketType) || !wa) {
    return NextResponse.json(
      { error: "Need ticket + valid phone / WhatsApp number" },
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

    const code = booked.codes[0];
    const ticketPageUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/ticket/${code}`;
    const qrDataUrl = await makeTicketQrDataUrl(ticketVerifyUrl(code));
    const message = ticketWhatsAppMessage({
      name: "Guest",
      code,
      eventLabel: booked.eventLabel,
      ticketPageUrl,
    });
    const waLink = selfSaveWhatsAppLink(wa, message);

    return NextResponse.json({
      ...booked,
      code,
      qrDataUrl,
      ticketPageUrl,
      waLink,
      message: "Booked · pay at Tribeca Cafe. Status in My tickets.",
    });
  } catch (e) {
    console.error("[book-venue]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not book" },
      { status: 500 },
    );
  }
}
