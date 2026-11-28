import { NextResponse } from "next/server";
import { getTicket, type TicketOptionId } from "@/lib/tickets";

function isTicketId(v: unknown): v is TicketOptionId {
  return v === "folk" || v === "sundowner" || v === "weekend";
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const ticketType = body?.ticketType;
  const quantity = Number(body?.quantity ?? 1);

  if (!isTicketId(ticketType) || !Number.isFinite(quantity) || quantity < 1 || quantity > 10) {
    return NextResponse.json({ error: "Invalid ticket" }, { status: 400 });
  }

  const ticket = getTicket(ticketType);
  const amount = ticket.price * quantity;
  const orderId = `tc_${ticketType}_${Date.now()}`;

  const appId = process.env.CASHFREE_APP_ID;
  const secret = process.env.CASHFREE_SECRET_KEY;
  const env = process.env.CASHFREE_ENV === "production" ? "production" : "sandbox";

  if (!appId || !secret) {
    return NextResponse.json({
      demo: true,
      orderId,
      amount,
      message: "Cashfree not configured",
    });
  }

  const base =
    env === "production"
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg";

  const res = await fetch(`${base}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-version": "2023-08-01",
      "x-client-id": appId,
      "x-client-secret": secret,
    },
    body: JSON.stringify({
      order_id: orderId,
      order_amount: amount,
      order_currency: "INR",
      customer_details: {
        customer_id: `guest_${Date.now()}`,
        customer_phone: body?.phone || "9999999999",
      },
      order_meta: {
        return_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/checkout/success?order_id={order_id}`,
      },
      order_note: `Tribeca Cafe · ${ticket.name} x${quantity}`,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    return NextResponse.json(
      { error: data?.message || "Cashfree order failed", details: data },
      { status: 502 },
    );
  }

  return NextResponse.json({
    orderId,
    paymentSessionId: data.payment_session_id,
    mode: env === "production" ? "production" : "sandbox",
    amount,
  });
}
