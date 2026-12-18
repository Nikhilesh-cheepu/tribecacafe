import { randomUUID } from "crypto";
import { db } from "@/prisma/db";
import { computeLoyaltyState, type LoyaltyKind } from "@/lib/loyalty-program";

async function rowsFor(clerkUserId: string) {
  return db.orm.public.LoyaltyCheckin.where({ clerkUserId }).all();
}

export async function loyaltyStateFor(clerkUserId: string) {
  return computeLoyaltyState(await rowsFor(clerkUserId));
}

export async function requestLoyalty(
  clerkUserId: string,
  kind: LoyaltyKind,
  guest: { name: string | null; contact: string | null },
) {
  const state = await loyaltyStateFor(clerkUserId);
  if (state.pending) throw new Error("You already have a request waiting for staff");
  if (kind === "visit" && !state.canCheckIn) {
    throw new Error(
      state.rewardReady
        ? "Claim your reward first"
        : state.checkedInToday
          ? "Already checked in today"
          : "Can't check in right now",
    );
  }
  if (kind === "reward" && !state.canClaim) throw new Error("No reward to claim yet");

  await db.orm.public.LoyaltyCheckin.create({
    id: randomUUID(),
    clerkUserId,
    guestName: guest.name,
    contact: guest.contact,
    kind,
    status: "pending",
  });
  return loyaltyStateFor(clerkUserId);
}

export async function cancelLoyaltyRequest(clerkUserId: string) {
  const state = await loyaltyStateFor(clerkUserId);
  if (!state.pending) return state;
  await db.orm.public.LoyaltyCheckin.where({ id: state.pending.id }).delete();
  return loyaltyStateFor(clerkUserId);
}

export async function listPendingLoyalty() {
  const pending = await db.orm.public.LoyaltyCheckin.where({ status: "pending" }).all();
  const items = await Promise.all(
    pending.map(async (p) => {
      const state = await loyaltyStateFor(p.clerkUserId);
      return {
        id: p.id,
        kind: p.kind as LoyaltyKind,
        guestName: p.guestName,
        contact: p.contact,
        createdAt: new Date(p.createdAt).toISOString(),
        stamps: state.stamps,
        goal: state.goal,
        lifetimeVisits: state.lifetimeVisits,
      };
    }),
  );
  return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function decideLoyalty(id: string, approve: boolean, staffUserId: string) {
  const row = await db.orm.public.LoyaltyCheckin.where({ id }).first();
  if (!row) throw new Error("Request not found");
  if (row.status !== "pending") throw new Error("Already handled");

  if (approve) {
    const state = await loyaltyStateFor(row.clerkUserId);
    if (row.kind === "visit" && state.rewardReady) {
      throw new Error("Guest has a reward waiting — they should claim it first");
    }
    if (row.kind === "reward" && !state.rewardReady) {
      throw new Error("Guest hasn't reached the reward yet");
    }
  }

  await db.orm.public.LoyaltyCheckin.where({ id }).update({
    status: approve ? "approved" : "rejected",
    decidedBy: staffUserId,
    decidedAt: new Date(),
  });
  return { kind: row.kind as LoyaltyKind, guestName: row.guestName };
}
