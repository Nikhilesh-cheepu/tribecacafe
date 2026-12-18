import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isStaffUser } from "@/lib/admin";
import { decideLoyalty, listPendingLoyalty } from "@/lib/loyalty-db";

async function requireStaff() {
  const { userId } = await auth();
  if (!userId) return null;
  const user = await currentUser();
  if (!user || !isStaffUser(user)) return null;
  return user;
}

export async function GET() {
  const staff = await requireStaff();
  if (!staff) return NextResponse.json({ error: "Staff only" }, { status: 403 });
  const requests = await listPendingLoyalty();
  return NextResponse.json({ requests }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const staff = await requireStaff();
  if (!staff) return NextResponse.json({ error: "Staff only" }, { status: 403 });
  const body = await req.json().catch(() => null);
  const id = String(body?.id || "");
  const action = String(body?.action || "");
  if (!id || (action !== "approve" && action !== "reject")) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  try {
    const result = await decideLoyalty(id, action === "approve", staff.id);
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
