import { NextResponse } from "next/server";
import { loyaltyPublicUrl } from "@/lib/loyalty";
import { makeLoyaltyQrPngBuffer } from "@/lib/qr";

/** Shared website QR for identical print loyalty cards. */
export async function GET() {
  try {
    const buf = await makeLoyaltyQrPngBuffer(loyaltyPublicUrl());
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch (e) {
    console.error("[loyalty/qr]", e);
    return NextResponse.json({ error: "Could not build QR" }, { status: 500 });
  }
}
