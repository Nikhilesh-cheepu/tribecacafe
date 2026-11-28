import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/admin";
import { checkInTicket, findTicketWithOrder, markPaymentDone } from "@/lib/tickets-db";
import { ticketLabel, type TicketOptionId } from "@/lib/tickets";

async function requireAdmin() {
  const { userId } = await auth();
  if (!userId) return false;
  const user = await currentUser();
  return isAdminUser(
    user
      ? { id: user.id, publicMetadata: user.publicMetadata as Record<string, unknown> }
      : { id: userId },
  );
}

export async function GET(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const code = new URL(req.url).searchParams.get("code")?.trim();
  if (!code) return NextResponse.json({ error: "Missing code" }, { status: 400 });

  const row = await findTicketWithOrder(code);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { ticket, order } = row;
  const paymentStatus = order?.status || "unknown";
  const amountDue = (order?.amountPaise ?? 0) / 100;
  const paymentPending = paymentStatus !== "paid";

  return NextResponse.json({
    code: ticket.code,
    eventKey: ticket.eventKey,
    eventLabel: ticketLabel(ticket.eventKey as TicketOptionId),
    whatsapp: ticket.whatsapp,
    checkedIn: ticket.checkedIn,
    checkedInAt: ticket.checkedInAt,
    paymentStatus,
    amountDue,
    paymentPending,
  });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const code = String(body?.code || "").trim();
  const action = String(body?.action || "checkin");
  if (!code) return NextResponse.json({ error: "Missing code" }, { status: 400 });

  if (action === "mark_paid") {
    const result = await markPaymentDone(code);
    if (!result.ok) return NextResponse.json(result, { status: 409 });
    return NextResponse.json({
      action: "mark_paid",
      ...result,
    });
  }

  const result = await checkInTicket(code);
  if (!result.ok) {
    return NextResponse.json(result, { status: 409 });
  }

  return NextResponse.json({
    ok: true,
    action: "checkin",
    code: result.ticket.code,
    eventLabel: ticketLabel(result.ticket.eventKey as TicketOptionId),
    whatsapp: result.ticket.whatsapp,
  });
}
