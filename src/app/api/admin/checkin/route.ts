import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isStaffUser } from "@/lib/admin";
import { checkInTicket, findTicketWithOrder, markPaymentDone } from "@/lib/tickets-db";
import { orderLabel } from "@/lib/tickets";

async function requireDoorStaff() {
  const { userId } = await auth();
  if (!userId) return false;
  const user = await currentUser();
  return isStaffUser(
    user
      ? { id: user.id, publicMetadata: user.publicMetadata as Record<string, unknown> }
      : { id: userId },
  );
}

export async function GET(req: Request) {
  if (!(await requireDoorStaff())) {
    return NextResponse.json({ error: "Staff only" }, { status: 403 });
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
    eventLabel: orderLabel(ticket.eventKey),
    whatsapp: ticket.whatsapp,
    checkedIn: ticket.checkedIn,
    checkedInAt: ticket.checkedInAt,
    paymentStatus,
    amountDue,
    paymentPending,
  });
}

export async function POST(req: Request) {
  if (!(await requireDoorStaff())) {
    return NextResponse.json({ error: "Staff only" }, { status: 403 });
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
    eventLabel: orderLabel(result.ticket.eventKey),
    whatsapp: result.ticket.whatsapp,
  });
}
