import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";
import { getEventBySlug, listLiveEvents } from "@/lib/events-db";
import { BOTH_EVENTS_SAVE } from "@/lib/tickets";

/**
 * Same-origin OG image for ticket shares.
 * WhatsApp / iMessage often fail or cache poorly on blob CDN URLs — this
 * proxies the event flyer from cafetribeca.in so the cover photo shows.
 * Weekend / both → composite of both flyers (floating cards).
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

  if (slug === "weekend" || slug === "both") {
    return weekendOgResponse();
  }

  const event = await getEventBySlug(slug);
  const flyerUrl = event?.flyerUrl ?? null;

  if (!flyerUrl) {
    return NextResponse.redirect(new URL("/apple-icon.png", "https://cafetribeca.in"), 302);
  }

  return proxyFlyer(flyerUrl);
}

async function weekendOgResponse() {
  const live = await listLiveEvents();
  const a = live[0];
  const b = live[1];
  const aUrl = a?.flyerUrl ?? null;
  const bUrl = b?.flyerUrl ?? null;

  if (!aUrl && !bUrl) {
    return NextResponse.redirect(new URL("/apple-icon.png", "https://cafetribeca.in"), 302);
  }

  // If only one flyer exists, still show a both-nights card with that one.
  try {
    const [aData, bData] = await Promise.all([
      aUrl ? toDataUrl(aUrl) : Promise.resolve(null),
      bUrl ? toDataUrl(bUrl) : Promise.resolve(null),
    ]);

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            background:
              "radial-gradient(ellipse at 30% 20%, rgba(255,167,38,0.4), transparent 55%), radial-gradient(ellipse at 80% 70%, rgba(236,64,122,0.35), transparent 50%), #0a0a0a",
            color: "white",
            padding: "48px 56px",
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              width: "100%",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  fontSize: 52,
                  fontWeight: 800,
                  letterSpacing: "-0.03em",
                  lineHeight: 1,
                }}
              >
                Both nights
              </div>
              <div
                style={{
                  marginTop: 12,
                  fontSize: 24,
                  fontWeight: 600,
                  opacity: 0.75,
                }}
              >
                Save ₹{BOTH_EVENTS_SAVE} · Tribeca Cafe
              </div>
            </div>
            <div
              style={{
                display: "flex",
                background: "#FFD54F",
                color: "#000",
                borderRadius: 999,
                padding: "10px 18px",
                fontSize: 20,
                fontWeight: 800,
              }}
            >
              Exclusive
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flex: 1,
              width: "100%",
              alignItems: "flex-end",
              justifyContent: "center",
              marginTop: 24,
              position: "relative",
            }}
          >
            {aData ? (
              <FlyerCard
                src={aData}
                name={a?.name || "Night 1"}
                style={{
                  position: "absolute",
                  left: 80,
                  bottom: 20,
                  transform: "rotate(-7deg)",
                }}
              />
            ) : null}
            {bData ? (
              <FlyerCard
                src={bData}
                name={b?.name || "Night 2"}
                style={{
                  position: "absolute",
                  right: 80,
                  bottom: 40,
                  transform: "rotate(7deg)",
                }}
              />
            ) : null}
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        headers: {
          "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  } catch (e) {
    console.error("[og/weekend]", e);
    // Fall back to first available flyer so share still shows something.
    const fallback = aUrl || bUrl;
    if (fallback) return proxyFlyer(fallback);
    return NextResponse.redirect(new URL("/apple-icon.png", "https://cafetribeca.in"), 302);
  }
}

function FlyerCard({
  src,
  name,
  style,
}: {
  src: string;
  name: string;
  style?: Record<string, string | number>;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: 340,
        height: 425,
        borderRadius: 18,
        overflow: "hidden",
        border: "2px solid rgba(255,255,255,0.28)",
        boxShadow: "0 24px 48px rgba(0,0,0,0.45)",
        background: "#111",
        ...style,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        width={340}
        height={425}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </div>
  );
}

async function toDataUrl(url: string): Promise<string> {
  const res = await fetch(url, { cache: "force-cache" });
  if (!res.ok) throw new Error(`Flyer fetch failed: ${res.status}`);
  const buf = await res.arrayBuffer();
  const contentType =
    res.headers.get("content-type") ||
    (url.includes(".png")
      ? "image/png"
      : url.includes(".webp")
        ? "image/webp"
        : "image/jpeg");
  const b64 = Buffer.from(buf).toString("base64");
  return `data:${contentType};base64,${b64}`;
}

async function proxyFlyer(flyerUrl: string) {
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
