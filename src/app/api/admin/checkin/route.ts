import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/admin";
import { checkInTicket, findTicketByCode } from "@/lib/tickets-db";
import { ticketLabel, type TicketOptionId } from "@/lib/tickets";

async function requireAdmin() {
  const { userId } = await auth();
  if (!userId) return false;
  const user = await currentUser();
  return isAdminUser(
    user
      ? { id: user.id, publicMetadata: user.publicMetadata as Record<string, unknown> }
      : { id: userId },
  );
}

export async function GET(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const code = new URL(req.url).searchParams.get("code")?.trim();
  if (!code) return NextResponse.json({ error: "Missing code" }, { status: 400 });

  const ticket = await findTicketByCode(code);
  if (!ticket) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    code: ticket.code,
    eventKey: ticket.eventKey,
    eventLabel: ticketLabel(ticket.eventKey as TicketOptionId),
    whatsapp: ticket.whatsapp,
    checkedIn: ticket.checkedIn,
    checkedInAt: ticket.checkedInAt,
  });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const code = String(body?.code || "").trim();
  if (!code) return NextResponse.json({ error: "Missing code" }, { status: 400 });

  const result = await checkInTicket(code);
  if (!result.ok) {
    return NextResponse.json(result, { status: 409 });
  }

  return NextResponse.json({
    ok: true,
    code: result.ticket.code,
    eventLabel: ticketLabel(result.ticket.eventKey as TicketOptionId),
    whatsapp: result.ticket.whatsapp,
  });
}
