import { NextResponse } from "next/server";
import { listLiveEvents } from "@/lib/events-db";

export async function GET() {
  try {
    const events = await listLiveEvents();
    return NextResponse.json({ events });
  } catch (e) {
    console.error("[api/events]", e);
    return NextResponse.json({ error: "Could not load events" }, { status: 500 });
  }
}
