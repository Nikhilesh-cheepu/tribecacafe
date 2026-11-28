import { NextResponse } from "next/server";
import { makeTicketQrDataUrl, ticketVerifyUrl } from "@/lib/qr";
import { issuePaidTicket } from "@/lib/tickets-db";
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
  const body = await req.json().catch(() => null);
  const ticketType = body?.ticketType;
  const wa = normalizeWa(String(body?.whatsapp || ""));

  if (!isTicketId(ticketType) || !wa) {
    return NextResponse.json({ error: "Need ticket + valid WhatsApp number" }, { status: 400 });
  }

  try {
    const issued = await issuePaidTicket({
      ticketType,
      whatsapp: wa,
      clerkUserId: body?.clerkUserId ?? null,
      quantity: Number(body?.quantity ?? 1),
      paymentRef: body?.paymentRef,
    });

    const code = issued.codes[0];
    const ticketPageUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/ticket/${code}`;
    const verifyUrl = ticketVerifyUrl(code);
    const qrDataUrl = await makeTicketQrDataUrl(verifyUrl);
    const message = ticketWhatsAppMessage({
      name: "Guest",
      code,
      eventLabel: issued.eventLabel,
      ticketPageUrl,
    });
    const waLink = selfSaveWhatsAppLink(wa, message);

    return NextResponse.json({
      orderId: issued.orderId,
      code,
      codes: issued.codes,
      eventLabel: issued.eventLabel,
      qrDataUrl,
      ticketPageUrl,
      waLink,
      amount: issued.amount,
    });
  } catch (e) {
    console.error("[tickets/issue]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not issue ticket" },
      { status: 500 },
    );
  }
}
