import { connection } from "next/server";
import { NextResponse } from "next/server";
import { getSiteContent } from "@/lib/site-content";

export async function GET() {
  await connection();
  const content = await getSiteContent();
  return NextResponse.json(
    { content },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
