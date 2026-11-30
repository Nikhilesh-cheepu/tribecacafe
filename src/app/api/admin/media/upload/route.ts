import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/admin";
import { uploadMedia } from "@/lib/blob";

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
  const folder = String(form.get("folder") || "site").replace(/[^\w/-]+/g, "");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Need file" }, { status: 400 });
  }

  const isImage = file.type.startsWith("image/");
  const isVideo = file.type.startsWith("video/");
  if (!isImage && !isVideo) {
    return NextResponse.json({ error: "Image or video only" }, { status: 400 });
  }
  // Serverless body limit ~4.5MB — larger cover videos should use a URL paste.
  if (file.size > 4.5 * 1024 * 1024) {
    return NextResponse.json(
      { error: "File must be under 4.5MB. For bigger videos, paste a Blob URL." },
      { status: 400 },
    );
  }

  try {
    const safe = file.name.replace(/[^\w.-]+/g, "_");
    const path = `${folder}/${Date.now()}-${safe}`;
    const blob = await uploadMedia(path, file, file.type);
    return NextResponse.json({ url: blob.url, contentType: file.type });
  } catch (e) {
    console.error("[admin/media/upload]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Upload failed" },
      { status: 500 },
    );
  }
}