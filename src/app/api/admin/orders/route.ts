import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/admin";
import {
  approvePendingOrder,
  listPendingOrders,
  rejectPendingOrder,
} from "@/lib/tickets-db";
import { ticketLabel, type TicketOptionId } from "@/lib/tickets";
import { selfSaveWhatsAppLink, ticketWhatsAppMessage } from "@/lib/whatsapp";
import { ticketVerifyUrl } from "@/lib/qr";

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

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const pending = await listPendingOrders();
  return NextResponse.json({
    orders: pending.map((o) => ({
      id: o.id,
      ticketType: o.ticketType,
      eventLabel: ticketLabel(o.ticketType as TicketOptionId),
      amount: o.amountPaise / 100,
      whatsapp: o.whatsapp,
      utr: o.utr,
      paymentProofUrl: o.paymentProofUrl,
      paymentNote: "paymentNote" in o ? (o as { paymentNote?: string | null }).paymentNote : null,
      createdAt: o.createdAt,
      clerkUserId: o.clerkUserId,
    })),
  });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const orderId = String(body?.orderId || "").trim();
  const action = String(body?.action || "approve");
  if (!orderId) return NextResponse.json({ error: "Missing orderId" }, { status: 400 });

  if (action === "reject") {
    const result = await rejectPendingOrder(orderId);
    if (!result.ok) return NextResponse.json(result, { status: 409 });
    return NextResponse.json(result);
  }

  const result = await approvePendingOrder(orderId);
  if (!result.ok) return NextResponse.json(result, { status: 409 });

  let waLink: string | null = null;
  if (result.codes[0] && result.whatsapp) {
    const code = result.codes[0];
    const ticketPageUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/ticket/${code}`;
    const message = ticketWhatsAppMessage({
      name: "Guest",
      code,
      eventLabel: result.eventLabel,
      ticketPageUrl,
    });
    waLink = selfSaveWhatsAppLink(result.whatsapp, message);
    void ticketVerifyUrl(code);
  }

  return NextResponse.json({ ...result, waLink });
}
