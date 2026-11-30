import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  appBaseUrl,
  cashfreeCustomerId,
  cashfreeMode,
  getCashfree,
} from "@/lib/cashfree";
import { listLiveEvents } from "@/lib/events-db";
import {
  cartTicketCount,
  isTicketOptionId,
  parseCart,
  ticketLabel,
  ticketPrice,
} from "@/lib/tickets";
import { createCashfreePendingOrder } from "@/lib/tickets-db";

function normalizeWa(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 10) return null;
  return digits.slice(-10);
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const ticketType = body?.ticketType;
  const wa = normalizeWa(String(body?.whatsapp || body?.phone || ""));
  const cart = typeof ticketType === "string" ? parseCart(ticketType) : null;
  const quantity = cart
    ? cartTicketCount(cart)
    : Number(body?.quantity ?? 1);

  if (
    !isTicketOptionId(ticketType) ||
    !Number.isFinite(quantity) ||
    quantity < 1 ||
    quantity > 20
  ) {
    return NextResponse.json({ error: "Invalid ticket" }, { status: 400 });
  }
  if (!wa) {
    return NextResponse.json({ error: "Need WhatsApp number" }, { status: 400 });
  }

  const catalog = await listLiveEvents();
  const amount = cart
    ? ticketPrice(ticketType, catalog)
    : ticketPrice(ticketType, catalog) * quantity;
  if (!amount || amount < 1) {
    return NextResponse.json({ error: "Unknown ticket / event" }, { status: 400 });
  }
  const cashfreeOrderId = `tc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const base = appBaseUrl();

  try {
    const booked = await createCashfreePendingOrder({
      ticketType,
      whatsapp: wa,
      clerkUserId: userId,
      quantity,
      cashfreeOrderId,
      amountPaise: amount * 100,
      eventLabel: ticketLabel(ticketType, catalog),
    });

    const cashfree = getCashfree();
    const response = await cashfree.PGCreateOrder({
      order_id: cashfreeOrderId,
      order_amount: amount,
      order_currency: "INR",
      order_note: ticketLabel(ticketType, catalog),
      customer_details: {
        customer_id: cashfreeCustomerId(userId),
        customer_phone: wa,
      },
      order_meta: {
        return_url: `${base}/checkout/success`,
        notify_url: `${base}/api/webhooks/cashfree`,
      },
      order_tags: {
        ticketType,
        dbOrderId: booked.orderId,
      },
    });

    const data = response.data;
    const paymentSessionId = data?.payment_session_id;
    if (!paymentSessionId) {
      return NextResponse.json(
        { error: "Cashfree did not return a payment session" },
        { status: 502 },
      );
    }

    return NextResponse.json({
      orderId: booked.orderId,
      cashfreeOrderId,
      amount,
      paymentSessionId,
      env: cashfreeMode(),
    });
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } }; message?: string };
    console.error("[payments/create]", err.response?.data || err);
    return NextResponse.json(
      {
        error:
          err.response?.data?.message ||
          err.message ||
          "Could not create payment",
      },
      { status: 502 },
    );
  }
}
