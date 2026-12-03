import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { createPendingUpiOrder } from "@/lib/tickets-db";
import { isTicketOptionId } from "@/lib/tickets";
import { normalizeGuestName, normalizeWa } from "@/lib/guest-contact";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "Invalid form" }, { status: 400 });
  }

  const ticketType = form.get("ticketType");
  const wa = normalizeWa(String(form.get("whatsapp") || ""));
  const holderName = normalizeGuestName(form.get("holderName") ?? form.get("name"));
  const utr = String(form.get("utr") || "")
    .trim()
    .replace(/\s+/g, "");
  const note = String(form.get("note") || "").trim() || null;
  const file = form.get("proof");

  if (!isTicketOptionId(ticketType) || !wa) {
    return NextResponse.json({ error: "Need ticket + valid WhatsApp" }, { status: 400 });
  }
  if (!holderName) {
    return NextResponse.json({ error: "Need your name" }, { status: 400 });
  }
  if (utr.length < 6) {
    return NextResponse.json(
      { error: "Enter UPI UTR / transaction ID (from PhonePe)" },
      { status: 400 },
    );
  }

  let paymentProofUrl: string | null = null;
  if (file && file instanceof File && file.size > 0) {
    if (file.size > 4_500_000) {
      return NextResponse.json({ error: "Screenshot must be under 4.5MB" }, { status: 400 });
    }
    const type = file.type || "image/jpeg";
    if (!type.startsWith("image/")) {
      return NextResponse.json({ error: "Proof must be an image" }, { status: 400 });
    }
    try {
      const blob = await put(
        `payments/proof/${userId}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, "_")}`,
        file,
        { access: "public", contentType: type, addRandomSuffix: true },
      );
      paymentProofUrl = blob.url;
    } catch (e) {
      console.error("[submit-payment] blob", e);
      return NextResponse.json(
        { error: "Could not upload screenshot. Try again or WhatsApp us." },
        { status: 500 },
      );
    }
  }

  try {
    const order = await createPendingUpiOrder({
      ticketType,
      whatsapp: wa,
      holderName,
      clerkUserId: userId,
      quantity: 1,
      utr,
      paymentProofUrl,
      paymentNote: note,
    });

    return NextResponse.json({
      ...order,
      message:
        "Payment submitted for review. Track status in My tickets — QR appears after we approve.",
    });
  } catch (e) {
    console.error("[submit-payment]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not submit payment" },
      { status: 500 },
    );
  }
}
