import { NextResponse } from "next/server";
import { getEventBySlug, listLiveEvents } from "@/lib/events-db";

export const runtime = "nodejs";

/**
 * Same-origin OG image for ticket shares.
 * WhatsApp / iMessage often fail or cache poorly on blob CDN URLs — this
 * proxies the event flyer from cafetribeca.in so the cover photo shows.
 */
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug: raw } = await ctx.params;
  const slug = decodeURIComponent(raw || "").trim().toLowerCase();
  if (!slug) {
    return NextResponse.json({ error: "Missing event" }, { status: 400 });
  }

  let flyerUrl: string | null = null;

  if (slug === "weekend" || slug === "both") {
    const live = await listLiveEvents();
    flyerUrl = live.find((e) => e.flyerUrl)?.flyerUrl ?? null;
  } else {
    const event = await getEventBySlug(slug);
    flyerUrl = event?.flyerUrl ?? null;
  }

  if (!flyerUrl) {
    return NextResponse.redirect(new URL("/apple-icon.png", "https://cafetribeca.in"), 302);
  }

  try {
    const upstream = await fetch(flyerUrl, { cache: "force-cache" });
    if (!upstream.ok) {
      return NextResponse.redirect(flyerUrl, 302);
    }
    const buf = await upstream.arrayBuffer();
    const contentType =
      upstream.headers.get("content-type") ||
      (flyerUrl.includes(".png")
        ? "image/png"
        : flyerUrl.includes(".webp")
          ? "image/webp"
          : "image/jpeg");

    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch {
    return NextResponse.redirect(flyerUrl, 302);
  }
}
