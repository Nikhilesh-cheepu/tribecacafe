import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  appBaseUrl,
  cashfreeCustomerId,
  cashfreeMode,
  getCashfree,
} from "@/lib/cashfree";
import { createCashfreeDonationOrder } from "@/lib/tickets-db";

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
  const amount = Number(body?.amount);
  const wa = normalizeWa(String(body?.whatsapp || body?.phone || ""));

  if (!Number.isFinite(amount) || amount < 1 || amount > 100_000) {
    return NextResponse.json(
      { error: "Enter an amount between ₹1 and ₹1,00,000" },
      { status: 400 },
    );
  }
  if (!wa) {
    return NextResponse.json({ error: "Need WhatsApp number" }, { status: 400 });
  }

  const rupees = Math.round(amount * 100) / 100;
  const cashfreeOrderId = `don_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const base = appBaseUrl();

  try {
    const booked = await createCashfreeDonationOrder({
      amountRupees: rupees,
      whatsapp: wa,
      clerkUserId: userId,
      cashfreeOrderId,
    });

    const cashfree = getCashfree();
    const response = await cashfree.PGCreateOrder({
      order_id: cashfreeOrderId,
      order_amount: rupees,
      order_currency: "INR",
      order_note: "Meal donation · Tribeca Cafe",
      customer_details: {
        customer_id: cashfreeCustomerId(userId),
        customer_phone: wa,
      },
      order_meta: {
        return_url: `${base}/checkout/success`,
        notify_url: `${base}/api/webhooks/cashfree`,
      },
      order_tags: {
        kind: "donation",
        dbOrderId: booked.orderId,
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
      orderId: booked.orderId,
      cashfreeOrderId,
      amount: rupees,
      paymentSessionId,
      env: cashfreeMode(),
    });
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } }; message?: string };
    console.error("[payments/donate]", err.response?.data || err);
    return NextResponse.json(
      {
        error:
          err.response?.data?.message ||
          err.message ||
          "Could not start donation",
      },
      { status: 502 },
    );
  }
}
