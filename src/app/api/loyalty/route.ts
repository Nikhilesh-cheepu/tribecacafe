import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { cancelLoyaltyRequest, loyaltyStateFor, requestLoyalty } from "@/lib/loyalty-db";

const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const state = await loyaltyStateFor(userId);
  return NextResponse.json({ state }, { headers: noStore });
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const action = String(body?.action || "");

  try {
    if (action === "cancel") {
      return NextResponse.json({ state: await cancelLoyaltyRequest(userId) }, { headers: noStore });
    }
    if (action !== "checkin" && action !== "claim") {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
    const user = await currentUser();
    const name =
      user?.fullName?.trim() || user?.firstName?.trim() || user?.username?.trim() || null;
    const contact =
      user?.primaryPhoneNumber?.phoneNumber ||
      user?.primaryEmailAddress?.emailAddress ||
      null;
    const state = await requestLoyalty(userId, action === "claim" ? "reward" : "visit", {
      name,
      contact,
    });
    return NextResponse.json({ state }, { headers: noStore });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Something went wrong" },
      { status: 400 },
    );
  }
}
