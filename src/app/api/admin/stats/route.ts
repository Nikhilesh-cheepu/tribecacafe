import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isStaffUser } from "@/lib/admin";
import { salesStats } from "@/lib/tickets-db";

async function requireStaff() {
  const { userId } = await auth();
  if (!userId) return false;
  const user = await currentUser();
  return isStaffUser(
    user
      ? { id: user.id, publicMetadata: user.publicMetadata as Record<string, unknown> }
      : { id: userId },
  );
}

export async function GET() {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: "Staff only" }, { status: 403 });
  }

  try {
    const stats = await salesStats();
    return NextResponse.json(stats);
  } catch (e) {
    console.error("[admin/stats]", e);
    return NextResponse.json({ error: "Could not load sales" }, { status: 500 });
  }
}
