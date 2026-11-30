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
      const rejected = t.kind === "rejected" || t.status === "rejected";
      const verified = checkedIn && !rejected;
      return {
        kind: t.kind,
        orderId: t.orderId,
        code: t.code ?? null,
        eventLabel: t.eventLabel,
        checkedIn,
        verified,
        rejected,
        // QR only while unpaid entry is still open
        qrDataUrl:
          !checkedIn && !rejected && t.qrPayload
            ? await makeTicketQrDataUrl(t.qrPayload)
            : null,
        // Always link when a code exists — opens QR or verified state
        ticketPageUrl: t.code ? `/ticket/${t.code}` : null,
        status: t.status,
        amount: t.amountPaise / 100,
        utr: t.utr ?? null,
      };
    }),
  );

  return NextResponse.json(
    { tickets },
    { headers: { "Cache-Control": "no-store" } },
  );
}
