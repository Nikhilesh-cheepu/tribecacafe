import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/admin";
import { generateEventCopy, packEventBlurb } from "@/lib/gemini";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const user = await currentUser();
  if (!user || !isAdminUser(user)) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const name = String(body?.name || "").trim();
  const dayLabel = String(body?.dayLabel || body?.day || "").trim();
  const dateLabel = String(body?.dateLabel || body?.date || "").trim();
  const imageBase64 = body?.imageBase64 ? String(body.imageBase64) : undefined;
  const mimeType = body?.mimeType ? String(body.mimeType) : undefined;

  if (!name || !dayLabel || !dateLabel) {
    return NextResponse.json({ error: "Need name, day, date" }, { status: 400 });
  }

  try {
    const copy = await generateEventCopy({
      name,
      dayLabel,
      dateLabel,
      imageBase64,
      mimeType,
    });
    return NextResponse.json({
      ...copy,
      blurbPacked: packEventBlurb(copy.blurb, copy.details),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  } catch (e) {
    console.error("[admin/events/ai-copy]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "AI copy failed" },
      { status: 500 },
    );
  }
}
