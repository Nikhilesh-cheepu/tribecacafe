import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isStaffUser } from "@/lib/admin";
import { appBaseUrl } from "@/lib/cashfree";
import {
  listVenueBookings,
  markOrderPaid,
} from "@/lib/tickets-db";
import {
  selfSaveWhatsAppLink,
  ticketWhatsAppMessage,
  venuePaymentWhatsAppMessage,
} from "@/lib/whatsapp";

async function requireStaff() {
  const { userId } = await auth();
  if (!userId) return false;
  const user = await currentUser();
  return isStaffUser(
    user
      ? { id: user.id, publicMetadata: user.publicMetadata as Record<string, unknown> }
      : { id: userId },
  );
}

function ticketPageUrl(code: string) {
  return `${appBaseUrl()}/ticket/${encodeURIComponent(code)}`;
}

function payPageUrl(orderId: string) {
  return `${appBaseUrl()}/pay/${encodeURIComponent(orderId)}`;
}

function waTicketLink(
  whatsapp: string,
  eventLabel: string,
  code: string,
  guestName?: string | null,
) {
  const message = ticketWhatsAppMessage({
    name: guestName?.trim() || "Guest",
    code,
    eventLabel,
    ticketPageUrl: ticketPageUrl(code),
  });
  return selfSaveWhatsAppLink(whatsapp, message);
}

function waPayLink(
  whatsapp: string,
  eventLabel: string,
  amountRupees: number,
  orderId: string,
  code?: string | null,
) {
  const message = venuePaymentWhatsAppMessage({
    eventLabel,
    amountRupees,
    payUrl: payPageUrl(orderId),
    ticketPageUrl: code ? ticketPageUrl(code) : null,
  });
  return selfSaveWhatsAppLink(whatsapp, message);
}

export async function GET() {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: "Staff only" }, { status: 403 });
  }

  const bookings = await listVenueBookings();
  return NextResponse.json({
    orders: bookings.map((o) => ({
      id: o.id,
      ticketType: o.ticketType,
      eventLabel: o.eventLabel,
      amount: o.amountRupees,
      status: o.status,
      paid: o.paid,
      whatsapp: o.whatsapp,
      holderName: o.holderName,
      codes: o.codes,
      createdAt:
        o.createdAt instanceof Date
          ? o.createdAt.toISOString()
          : String(o.createdAt),
      payUrl: payPageUrl(o.id),
      ticketUrl: o.codes[0] ? ticketPageUrl(o.codes[0]) : null,
    })),
  });
}

export async function POST(req: Request) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: "Staff only" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const orderId = String(body?.orderId || "").trim();
  const action = String(body?.action || "").trim();
  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  const bookings = await listVenueBookings();
  const row = bookings.find((b) => b.id === orderId);
  // Also allow mark_paid / send on any order id via markOrderPaid lookup
  if (!row && action !== "mark_paid") {
    return NextResponse.json({ error: "Venue booking not found" }, { status: 404 });
  }

  if (action === "wa_pay") {
    const target = row!;
    if (target.paid) {
      return NextResponse.json({ error: "Already paid — send QR instead" }, { status: 409 });
    }
    if (!target.whatsapp) {
      return NextResponse.json({ error: "No WhatsApp on this booking" }, { status: 400 });
    }
    return NextResponse.json({
      ok: true,
      waLink: waPayLink(
        target.whatsapp,
        target.eventLabel,
        target.amountRupees,
        target.id,
        target.codes[0],
      ),
    });
  }

  if (action === "wa_qr") {
    const target = row!;
    if (!target.whatsapp) {
      return NextResponse.json({ error: "No WhatsApp on this booking" }, { status: 400 });
    }
    const code = target.codes[0];
    if (!code) {
      return NextResponse.json({ error: "No ticket code yet" }, { status: 400 });
    }
    return NextResponse.json({
      ok: true,
      waLink: waTicketLink(target.whatsapp, target.eventLabel, code, target.holderName),
    });
  }

  if (action === "mark_paid") {
    const result = await markOrderPaid(orderId);
    if (!result.ok) return NextResponse.json(result, { status: 409 });

    let waLink: string | null = null;
    if (result.whatsapp && result.codes[0]) {
      const row = bookings.find((b) => b.id === orderId);
      waLink = waTicketLink(
        result.whatsapp,
        result.eventLabel,
        result.codes[0],
        row?.holderName,
      );
    }
    return NextResponse.json({ ...result, waLink });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
