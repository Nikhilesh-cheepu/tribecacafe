import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/admin";
import { createEvent, listAllEvents } from "@/lib/events-db";
import { isValidEventPrice } from "@/lib/tickets";

async function requireAdmin() {
  const { userId } = await auth();
  if (!userId) return null;
  const user = await currentUser();
  if (!user || !isAdminUser(user)) return null;
  return user;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const events = await listAllEvents();
  return NextResponse.json({ events });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const name = String(body?.name || "").trim();
  const slug = String(body?.slug || name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const dayLabel = String(body?.dayLabel || body?.day || "").trim();
  const dateLabel = String(body?.dateLabel || body?.date || "").trim();
  const blurb = String(body?.blurb || "").trim();
  const singlePrice = Number(body?.singlePrice);
  const couplePrice = Number(body?.couplePrice);
  const flyerUrl = body?.flyerUrl ? String(body.flyerUrl) : null;
  const accent = body?.accent ? String(body.accent) : undefined;
  const flyerGradient = body?.flyerGradient ? String(body.flyerGradient) : undefined;

  if (!name || !slug || !dayLabel || !dateLabel) {
    return NextResponse.json({ error: "Need name, day, date" }, { status: 400 });
  }
  if (!isValidEventPrice(singlePrice) || !isValidEventPrice(couplePrice)) {
    return NextResponse.json({ error: "Prices must be ₹0 or more" }, { status: 400 });
  }

  try {
    const event = await createEvent({
      slug,
      name,
      dayLabel,
      dateLabel,
      blurb,
      singlePrice,
      couplePrice,
      flyerUrl,
      accent,
      flyerGradient,
      live: body?.live !== false,
    });
    return NextResponse.json({ event });
  } catch (e) {
    console.error("[admin/events]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not create event" },
      { status: 500 },
    );
  }
}
