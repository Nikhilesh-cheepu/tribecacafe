/** Print-first loyalty punch card — 12 visits, gift every 3rd. No digital tracking. */

export const LOYALTY_SITE_PATH = "/loyalty";
export const LOYALTY_PRINT_PATH = "/loyalty/print";
export const LOYALTY_STAMP_COUNT = 12;

export const LOYALTY_REWARDS = [
  { visit: 3, label: "10% off", short: "10%" },
  { visit: 6, label: "Free item", short: "Free" },
  { visit: 9, label: "20% off", short: "20%" },
  { visit: 12, label: "Big treat", short: "Treat" },
] as const;

export function loyaltyPublicUrl() {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "https://cafetribeca.in";
  return `${base.replace(/\/$/, "")}${LOYALTY_SITE_PATH}`;
}

export function isLoyaltyRewardVisit(n: number) {
  return LOYALTY_REWARDS.some((r) => r.visit === n);
}

export function loyaltyRewardForVisit(n: number) {
  return LOYALTY_REWARDS.find((r) => r.visit === n) ?? null;
}
