import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getCashfree } from "@/lib/cashfree";
import { db } from "@/prisma/db";
import { fulfillCashfreePaidOrder } from "@/lib/tickets-db";

export async function POST(req: Request) {
  const { userId } = await auth();

  const body = await req.json().catch(() => null);
  const orderId = String(body?.orderId || body?.cashfreeOrderId || "").trim();
  if (!orderId) {
    return NextResponse.json({ error: "Missing order id" }, { status: 400 });
  }

  const local =
    (await db.orm.public.Order.where({ id: orderId }).first()) ||
    (await db.orm.public.Order.where({ cashfreeOrderId: orderId }).first());

  if (!local) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const venueOnline =
    typeof local.cashfreeOrderId === "string" &&
    local.cashfreeOrderId.startsWith("tc_venue_");

  // Venue WhatsApp pay links may open without a Clerk session; allow verify there.
  if (!venueOnline) {
    if (!userId) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }
    if (local.clerkUserId && local.clerkUserId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }
  if (!local.cashfreeOrderId) {
    return NextResponse.json({ error: "Not a Cashfree order" }, { status: 400 });
  }

  try {
    const cashfree = getCashfree();
    const response = await cashfree.PGFetchOrder(local.cashfreeOrderId);
    const orderStatus = String(response.data?.order_status || "").toUpperCase();

    if (orderStatus !== "PAID") {
      return NextResponse.json({
        status: orderStatus || "UNKNOWN",
        paid: false,
        orderId: local.id,
        cashfreeOrderId: local.cashfreeOrderId,
      });
    }

    let paymentId: string | null = null;
    try {
      const payments = await cashfree.PGOrderFetchPayments(local.cashfreeOrderId);
      const list = Array.isArray(payments.data) ? payments.data : [];
      const success = list.find(
        (p: { payment_status?: string; cf_payment_id?: string | number }) =>
          String(p.payment_status || "").toUpperCase() === "SUCCESS",
      );
      paymentId = success?.cf_payment_id != null ? String(success.cf_payment_id) : null;
    } catch {
      /* optional */
    }

    const fulfilled = await fulfillCashfreePaidOrder({
      cashfreeOrderId: local.cashfreeOrderId,
      cashfreePaymentId: paymentId,
    });

    if (!fulfilled.ok) {
      return NextResponse.json({ error: fulfilled.error }, { status: 500 });
    }

    return NextResponse.json({
      status: "PAID",
      paid: true,
      orderId: fulfilled.orderId,
      codes: fulfilled.codes,
      eventLabel: fulfilled.eventLabel,
      amount: fulfilled.amount,
      alreadyPaid: fulfilled.alreadyPaid,
    });
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } }; message?: string };
    console.error("[payments/verify]", err.response?.data || err);
    return NextResponse.json(
      { error: err.response?.data?.message || err.message || "Verify failed" },
      { status: 502 },
    );
  }
}
