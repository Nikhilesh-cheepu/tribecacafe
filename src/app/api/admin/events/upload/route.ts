import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/admin";
import { uploadMedia } from "@/lib/blob";
import { updateEventFlyer } from "@/lib/events-db";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const user = await currentUser();
  if (!user || !isAdminUser(user)) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid form" }, { status: 400 });

  const file = form.get("file");
  const slug = String(form.get("slug") || "").trim();
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Need image file" }, { status: 400 });
  }
  if (!slug) return NextResponse.json({ error: "Need slug" }, { status: 400 });
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File must be an image" }, { status: 400 });
  }
  if (file.size > 4.5 * 1024 * 1024) {
    return NextResponse.json({ error: "Image must be under 4.5MB" }, { status: 400 });
  }

  try {
    const safe = file.name.replace(/[^\w.-]+/g, "_");
    const path = `events/${slug}/${Date.now()}-${safe}`;
    const blob = await uploadMedia(path, file, file.type);
    const event = await updateEventFlyer(slug, blob.url);
    return NextResponse.json({ url: blob.url, event });
  } catch (e) {
    console.error("[admin/events/upload]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Upload failed" },
      { status: 500 },
    );
  }
}
