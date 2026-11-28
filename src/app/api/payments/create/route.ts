import { NextResponse } from "next/server";
import { isTicketOptionId, ticketLabel, ticketPrice } from "@/lib/tickets";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const ticketType = body?.ticketType;
  const quantity = Number(body?.quantity ?? 1);

  if (!isTicketOptionId(ticketType) || !Number.isFinite(quantity) || quantity < 1 || quantity > 10) {
    return NextResponse.json({ error: "Invalid ticket" }, { status: 400 });
  }

  const name = ticketLabel(ticketType);
  const amount = ticketPrice(ticketType) * quantity;
  const orderId = `tc_${ticketType}_${Date.now()}`;

  const appId = process.env.CASHFREE_APP_ID;
  const secret = process.env.CASHFREE_SECRET_KEY;
  const env = process.env.CASHFREE_ENV === "production" ? "production" : "sandbox";

  if (!appId || !secret) {
    return NextResponse.json({
      demo: true,
      orderId,
      amount,
      message: "Payment gateway not configured",
    });
  }

  const base =
    env === "production"
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg";

  const returnUrl =
    (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000") +
    `/tickets?paid=1&order=${orderId}`;

  const res = await fetch(`${base}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-client-id": appId,
      "x-client-secret": secret,
      "x-api-version": "2023-08-01",
    },
    body: JSON.stringify({
      order_id: orderId,
      order_amount: amount,
      order_currency: "INR",
      order_note: name,
      customer_details: {
        customer_id: `guest_${Date.now()}`,
        customer_phone: "9999999999",
      },
      order_meta: { return_url: returnUrl },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json(
      { error: data.message || "Could not create payment" },
      { status: 502 },
    );
  }

  return NextResponse.json({
    orderId,
    amount,
    paymentSessionId: data.payment_session_id,
    env,
  });
}
