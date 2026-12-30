import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/admin";
import {
  appBaseUrl,
  cashfreeCustomerId,
  cashfreeMode,
  getCashfree,
} from "@/lib/cashfree";
import { listLiveEvents } from "@/lib/events-db";
import {
  adminPayPrice,
  cartTicketCount,
  isTicketOptionId,
  orderListAmount,
  parseCart,
  ticketLabel,
} from "@/lib/tickets";
import { createCashfreePendingOrder } from "@/lib/tickets-db";
import { normalizeGuestName, normalizeWa } from "@/lib/guest-contact";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const ticketType = body?.ticketType;
  const wa = normalizeWa(String(body?.whatsapp || body?.phone || ""));
  const holderName = normalizeGuestName(body?.holderName ?? body?.name);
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
  if (!holderName) {
    return NextResponse.json({ error: "Need your name" }, { status: 400 });
  }

  const catalog = await listLiveEvents();
  const listAmount = orderListAmount(ticketType, quantity, catalog);
  if (listAmount === null) {
    return NextResponse.json({ error: "Unknown ticket / event" }, { status: 400 });
  }
  if (listAmount < 1) {
    return NextResponse.json(
      { error: "This ticket is free — book it without payment" },
      { status: 400 },
    );
  }
  const user = await currentUser();
  const admin = isAdminUser(
    user
      ? { id: user.id, publicMetadata: user.publicMetadata as Record<string, unknown> }
      : { id: userId },
  );
  const { listPrice, payPrice, discount } = adminPayPrice(listAmount, admin);
  const amount = payPrice;
  const cashfreeOrderId = `tc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const base = appBaseUrl();

  try {
    const booked = await createCashfreePendingOrder({
      ticketType,
      whatsapp: wa,
      holderName,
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
      order_note: admin
        ? `${ticketLabel(ticketType, catalog)} · admin ₹1`
        : ticketLabel(ticketType, catalog),
      customer_details: {
        customer_id: cashfreeCustomerId(userId),
        customer_phone: wa,
        customer_name: holderName,
      },
      order_meta: {
        return_url: `${base}/checkout/success`,
        notify_url: `${base}/api/webhooks/cashfree`,
      },
      order_tags: {
        ticketType,
        dbOrderId: booked.orderId,
        ...(admin ? { adminDiscount: "1" } : {}),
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
      listPrice,
      discount,
      adminDiscount: admin,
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
