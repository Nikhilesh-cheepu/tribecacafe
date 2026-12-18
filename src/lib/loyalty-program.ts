/** Digital loyalty: every 3rd approved visit unlocks ₹500 off; claiming it resets the cycle. */

export const LOYALTY_PATH = "/loyalty";
export const LOYALTY_GOAL = 3;
export const LOYALTY_REWARD_LABEL = "₹500 off";

export type LoyaltyKind = "visit" | "reward";
export type LoyaltyStatus = "pending" | "approved" | "rejected";

export type LoyaltyRow = {
  id: string;
  kind: string;
  status: string;
  createdAt: Date | string;
  decidedAt?: Date | string | null;
};

export type LoyaltyState = {
  stamps: number;
  goal: number;
  rewardReady: boolean;
  lifetimeVisits: number;
  rewardsClaimed: number;
  pending: { id: string; kind: LoyaltyKind; createdAt: string } | null;
  lastRejected: { kind: LoyaltyKind; at: string } | null;
  checkedInToday: boolean;
  canCheckIn: boolean;
  canClaim: boolean;
};

function istDay(d: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
}

const asDate = (v: Date | string) => (v instanceof Date ? v : new Date(v));

export function computeLoyaltyState(rows: LoyaltyRow[], now = new Date()): LoyaltyState {
  const sorted = [...rows].sort(
    (a, b) => asDate(a.createdAt).getTime() - asDate(b.createdAt).getTime(),
  );

  let stamps = 0;
  let lifetimeVisits = 0;
  let rewardsClaimed = 0;
  let checkedInToday = false;
  const today = istDay(now);

  for (const r of sorted) {
    if (r.status !== "approved") continue;
    if (r.kind === "visit") {
      stamps = Math.min(LOYALTY_GOAL, stamps + 1);
      lifetimeVisits++;
      if (istDay(asDate(r.decidedAt ?? r.createdAt)) === today) checkedInToday = true;
    } else if (r.kind === "reward") {
      stamps = 0;
      rewardsClaimed++;
    }
  }

  const pendingRow = sorted.findLast((r) => r.status === "pending") ?? null;
  const last = sorted.at(-1) ?? null;
  const rewardReady = stamps >= LOYALTY_GOAL;

  return {
    stamps,
    goal: LOYALTY_GOAL,
    rewardReady,
    lifetimeVisits,
    rewardsClaimed,
    pending: pendingRow
      ? {
          id: pendingRow.id,
          kind: pendingRow.kind as LoyaltyKind,
          createdAt: asDate(pendingRow.createdAt).toISOString(),
        }
      : null,
    lastRejected:
      last && last.status === "rejected"
        ? {
            kind: last.kind as LoyaltyKind,
            at: asDate(last.decidedAt ?? last.createdAt).toISOString(),
          }
        : null,
    checkedInToday,
    canCheckIn: !pendingRow && !rewardReady && !checkedInToday,
    canClaim: !pendingRow && rewardReady,
  };
}
