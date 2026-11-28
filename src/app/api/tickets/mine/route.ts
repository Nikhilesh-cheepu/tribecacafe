import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { makeTicketQrDataUrl } from "@/lib/qr";
import { ticketsForClerkUser } from "@/lib/tickets-db";
import { ticketLabel, type TicketOptionId } from "@/lib/tickets";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const rows = await ticketsForClerkUser(userId);
  const tickets = await Promise.all(
    rows.map(async (t) => ({
      code: t.code,
      eventKey: t.eventKey,
      eventLabel: ticketLabel(t.eventKey as TicketOptionId),
      checkedIn: t.checkedIn,
      qrDataUrl: await makeTicketQrDataUrl(t.qrPayload),
      ticketPageUrl: `/ticket/${t.code}`,
      status: t.status,
    })),
  );

  return NextResponse.json({ tickets });
}
