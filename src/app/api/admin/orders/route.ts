import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isStaffUser } from "@/lib/admin";
import {
  approvePendingOrder,
  listPendingOrders,
  rejectPendingOrder,
} from "@/lib/tickets-db";
import { db } from "@/prisma/db";
import { orderLabel } from "@/lib/tickets";
import { selfSaveWhatsAppLink, ticketWhatsAppMessage } from "@/lib/whatsapp";
import { ticketVerifyUrl } from "@/lib/qr";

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

export async function GET() {
  if (!(await requireDoorStaff())) {
    return NextResponse.json({ error: "Staff only" }, { status: 403 });
  }

  const pending = await listPendingOrders();
  const orders = await Promise.all(
    pending.map(async (o) => {
      const tix = await db.orm.public.Ticket.where({ orderId: o.id }).all();
      const holderName = tix.find((t) => t.holderName)?.holderName?.trim() || null;
      return {
        id: o.id,
        ticketType: o.ticketType,
        eventLabel: orderLabel(o.ticketType),
        amount: o.amountPaise / 100,
        whatsapp: o.whatsapp,
        holderName,
        utr: o.utr,
        paymentProofUrl: o.paymentProofUrl,
        paymentNote:
          "paymentNote" in o ? (o as { paymentNote?: string | null }).paymentNote : null,
        createdAt: o.createdAt,
        clerkUserId: o.clerkUserId,
      };
    }),
  );
  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  if (!(await requireDoorStaff())) {
    return NextResponse.json({ error: "Staff only" }, { status: 403 });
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
    const tix = await db.orm.public.Ticket.where({ orderId }).all();
    const guestName = tix.find((t) => t.holderName)?.holderName?.trim() || "Guest";
    const message = ticketWhatsAppMessage({
      name: guestName,
      code,
      eventLabel: result.eventLabel,
      ticketPageUrl,
    });
    waLink = selfSaveWhatsAppLink(result.whatsapp, message);
    void ticketVerifyUrl(code);
  }

  return NextResponse.json({ ...result, waLink });
}
