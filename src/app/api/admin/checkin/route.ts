import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isStaffUser } from "@/lib/admin";
import {
  checkInTicket,
  findTicketWithOrder,
  markPaymentDone,
  rejectDoorTicket,
} from "@/lib/tickets-db";
import { orderLabel } from "@/lib/tickets";

const DOOR_REJECT_PIN = process.env.DOOR_REJECT_PIN?.trim() || "7013";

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

function doorRejected(order: { status: string; paymentNote?: string | null } | null | undefined) {
  if (!order) return false;
  if (order.status === "rejected") return true;
  return Boolean(order.paymentNote?.startsWith("Door reject:"));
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
  const rejected = doorRejected(order);
  const paymentPending = paymentStatus !== "paid" && !rejected;

  return NextResponse.json({
    code: ticket.code,
    eventKey: ticket.eventKey,
    eventLabel: orderLabel(ticket.eventKey),
    holderName: ticket.holderName || null,
    whatsapp: ticket.whatsapp || order?.whatsapp || order?.phone || null,
    phone: order?.phone || ticket.whatsapp || null,
    checkedIn: ticket.checkedIn,
    checkedInAt: ticket.checkedInAt,
    paymentStatus,
    amountDue,
    paymentPending,
    rejected,
    rejectReason: rejected
      ? (order?.paymentNote || "").replace(/^Door reject:\s*/i, "") || null
      : null,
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

  if (action === "reject") {
    const pin = String(body?.pin || "").trim();
    const reason = String(body?.reason || "").trim();
    if (pin !== DOOR_REJECT_PIN) {
      return NextResponse.json({ error: "Wrong reject password" }, { status: 403 });
    }
    if (reason.length < 2) {
      return NextResponse.json({ error: "Enter a reject reason" }, { status: 400 });
    }
    const result = await rejectDoorTicket(code, reason);
    if (!result.ok) return NextResponse.json(result, { status: 409 });
    return NextResponse.json({
      ok: true,
      action: "reject",
      code: result.ticket.code,
      eventLabel: result.eventLabel,
      whatsapp: result.whatsapp,
      reason: result.reason,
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
