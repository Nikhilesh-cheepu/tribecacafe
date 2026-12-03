import { NextResponse } from "next/server";
import {
  appBaseUrl,
  cashfreeCustomerId,
  cashfreeMode,
  getCashfree,
} from "@/lib/cashfree";
import {
  attachCashfreeToVenueOrder,
  getOrderById,
} from "@/lib/tickets-db";
import { db } from "@/prisma/db";
import { orderLabel } from "@/lib/tickets";

/**
 * Public summary for the WhatsApp pay link page.
 */
export async function GET(req: Request) {
  const orderId = new URL(req.url).searchParams.get("orderId")?.trim() || "";
  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }
  const order = await getOrderById(orderId);
  if (!order) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  if (order.status !== "pay_at_venue" && order.status !== "paid") {
    return NextResponse.json({ error: "Booking not available" }, { status: 409 });
  }
  return NextResponse.json({
    orderId: order.id,
    eventLabel: orderLabel(order.ticketType),
    amount: order.amountPaise / 100,
    paid: order.status === "paid",
    status: order.status,
  });
}

/**
 * Start Cashfree checkout for an existing pay-at-venue hold.
 * Public — guests open the WhatsApp pay link without staff login.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const orderId = String(body?.orderId || "").trim();
  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  const order = await getOrderById(orderId);
  if (!order) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  if (order.status === "paid") {
    return NextResponse.json({ error: "Already paid", alreadyPaid: true }, { status: 409 });
  }
  if (order.status !== "pay_at_venue") {
    return NextResponse.json(
      { error: "This booking is not a venue hold" },
      { status: 409 },
    );
  }

  const amount = order.amountPaise / 100;
  if (!amount || amount < 1) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }

  const cashfreeOrderId = `tc_venue_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const attached = await attachCashfreeToVenueOrder(orderId, cashfreeOrderId);
  if (!attached.ok) {
    return NextResponse.json({ error: attached.error }, { status: 409 });
  }

  const wa = (order.whatsapp || order.phone || "").replace(/\D/g, "").slice(-10);
  const base = appBaseUrl();
  const label = orderLabel(order.ticketType);
  const tix = await db.orm.public.Ticket.where({ orderId }).all();
  const guestName = tix.find((t) => t.holderName)?.holderName?.trim() || undefined;

  try {
    const cashfree = getCashfree();
    const response = await cashfree.PGCreateOrder({
      order_id: cashfreeOrderId,
      order_amount: amount,
      order_currency: "INR",
      order_note: `${label} · venue hold`,
      customer_details: {
        customer_id: cashfreeCustomerId(order.clerkUserId || `venue_${orderId}`),
        customer_phone: wa || "9999999999",
        ...(guestName ? { customer_name: guestName } : {}),
      },
      order_meta: {
        return_url: `${base}/checkout/success?order_id=${encodeURIComponent(cashfreeOrderId)}`,
        notify_url: `${base}/api/webhooks/cashfree`,
      },
      order_tags: {
        ticketType: order.ticketType,
        dbOrderId: orderId,
        venueHold: "1",
      },
    });

    const paymentSessionId = response.data?.payment_session_id;
    if (!paymentSessionId) {
      return NextResponse.json(
        { error: "Cashfree did not return a payment session" },
        { status: 502 },
      );
    }

    return NextResponse.json({
      orderId,
      cashfreeOrderId,
      amount,
      eventLabel: label,
      paymentSessionId,
      env: cashfreeMode(),
    });
  } catch (e) {
    console.error("[payments/venue-pay]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not start payment" },
      { status: 500 },
    );
  }
}
