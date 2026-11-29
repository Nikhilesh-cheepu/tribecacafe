import { NextResponse } from "next/server";
import { getCashfree } from "@/lib/cashfree";
import { fulfillCashfreePaidOrder } from "@/lib/tickets-db";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-webhook-signature") || "";
  const timestamp = req.headers.get("x-webhook-timestamp") || "";

  if (!signature || !timestamp) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  try {
    const cashfree = getCashfree();
    cashfree.PGVerifyWebhookSignature(signature, rawBody, timestamp);
  } catch (e) {
    console.error("[webhooks/cashfree] bad signature", e);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let payload: {
    type?: string;
    data?: {
      order?: { order_id?: string; order_status?: string };
      payment?: { cf_payment_id?: string | number; payment_status?: string };
    };
  };

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const type = String(payload.type || "");
  const cfOrderId = payload.data?.order?.order_id;
  const paymentStatus = String(payload.data?.payment?.payment_status || "").toUpperCase();
  const orderStatus = String(payload.data?.order?.order_status || "").toUpperCase();

  const paidEvent =
    type === "PAYMENT_SUCCESS_WEBHOOK" ||
    paymentStatus === "SUCCESS" ||
    orderStatus === "PAID";

  if (paidEvent && cfOrderId) {
    const paymentId =
      payload.data?.payment?.cf_payment_id != null
        ? String(payload.data.payment.cf_payment_id)
        : null;
    try {
      await fulfillCashfreePaidOrder({
        cashfreeOrderId: cfOrderId,
        cashfreePaymentId: paymentId,
      });
    } catch (e) {
      console.error("[webhooks/cashfree] fulfill", e);
      // Still 200 so Cashfree does not hammer retries for app bugs after accept
    }
  }

  return new NextResponse("OK", { status: 200 });
}
