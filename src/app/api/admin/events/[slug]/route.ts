import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/admin";
import { deleteEvent, getEventBySlug, updateEvent } from "@/lib/events-db";
import { isValidEventPrice } from "@/lib/tickets";

type Ctx = { params: Promise<{ slug: string }> };

async function requireAdmin() {
  const { userId } = await auth();
  if (!userId) return null;
  const user = await currentUser();
  if (!user || !isAdminUser(user)) return null;
  return user;
}

export async function GET(_req: Request, ctx: Ctx) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const { slug } = await ctx.params;
  const event = await getEventBySlug(slug);
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ event });
}

export async function PATCH(req: Request, ctx: Ctx) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const { slug } = await ctx.params;
  const body = await req.json().catch(() => null);

  const singlePrice =
    body?.singlePrice !== undefined ? Number(body.singlePrice) : undefined;
  const couplePrice =
    body?.couplePrice !== undefined ? Number(body.couplePrice) : undefined;
  if (
    (singlePrice !== undefined && !isValidEventPrice(singlePrice)) ||
    (couplePrice !== undefined && !isValidEventPrice(couplePrice))
  ) {
    return NextResponse.json({ error: "Prices must be ₹0 or more" }, { status: 400 });
  }

  try {
    const event = await updateEvent(slug, {
      name: body?.name !== undefined ? String(body.name) : undefined,
      dayLabel:
        body?.dayLabel !== undefined
          ? String(body.dayLabel)
          : body?.day !== undefined
            ? String(body.day)
            : undefined,
      dateLabel:
        body?.dateLabel !== undefined
          ? String(body.dateLabel)
          : body?.date !== undefined
            ? String(body.date)
            : undefined,
      blurb: body?.blurb !== undefined ? String(body.blurb) : undefined,
      singlePrice,
      couplePrice,
      flyerUrl: body?.flyerUrl !== undefined ? body.flyerUrl : undefined,
      accent: body?.accent !== undefined ? String(body.accent) : undefined,
      live: body?.live !== undefined ? Boolean(body.live) : undefined,
      sortOrder: body?.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
    });
    return NextResponse.json({ event });
  } catch (e) {
    console.error("[admin/events PATCH]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Update failed" },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const { slug } = await ctx.params;
  try {
    await deleteEvent(slug);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[admin/events DELETE]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Delete failed" },
      { status: 500 },
    );
  }
}
