import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/admin";
import {
  clearSiteContentCache,
  defaultSiteContent,
  getSiteContent,
  saveSiteContent,
  type SiteContent,
} from "@/lib/site-content";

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
  const content = await getSiteContent();
  return NextResponse.json({ content });
}

export async function PUT(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  try {
    const current = await getSiteContent();
    const rawGallery = Array.isArray(body.gallery)
      ? (body.gallery as SiteContent["gallery"])
      : current.gallery;
    const next: SiteContent = {
      ...defaultSiteContent(),
      ...current,
      ...body,
      gallery: rawGallery.map((g) => ({ ...g, title: "" })),
    };
    clearSiteContentCache();
    const content = await saveSiteContent(next);
    revalidatePath("/");
    return NextResponse.json({ content });
  } catch (e) {
    console.error("[admin/content PUT]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Save failed" },
      { status: 500 },
    );
  }
}
