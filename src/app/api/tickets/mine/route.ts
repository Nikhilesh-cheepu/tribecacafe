import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { makeTicketQrDataUrl } from "@/lib/qr";
import { ticketsForClerkUser } from "@/lib/tickets-db";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const rows = await ticketsForClerkUser(userId);
  const tickets = await Promise.all(
    rows.map(async (t) => {
      const checkedIn = t.checkedIn ?? false;
      return {
        kind: t.kind,
        orderId: t.orderId,
        code: t.code ?? null,
        eventLabel: t.eventLabel,
        checkedIn,
        // After admin check-in, QR is disabled everywhere
        qrDataUrl:
          !checkedIn && t.qrPayload ? await makeTicketQrDataUrl(t.qrPayload) : null,
        ticketPageUrl: t.code && !checkedIn ? `/ticket/${t.code}` : null,
        status: t.status,
        amount: t.amountPaise / 100,
        utr: t.utr ?? null,
      };
    }),
  );

  return NextResponse.json({ tickets });
}
