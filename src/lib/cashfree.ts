import { Cashfree, CFEnvironment } from "cashfree-pg";

export function cashfreeMode(): "sandbox" | "production" {
  const flagged = process.env.CASHFREE_ENV?.trim().toLowerCase();
  if (flagged === "production" || flagged === "prod") return "production";
  if (flagged === "sandbox" || flagged === "test") return "sandbox";
  // Production App IDs are often numeric; sandbox keys usually start with TEST
  const appId = process.env.CASHFREE_APP_ID?.trim() || "";
  if (/^TEST/i.test(appId)) return "sandbox";
  if (/^\d/.test(appId) || /^PROD/i.test(appId)) return "production";
  return "sandbox";
}

export function getCashfree() {
  const appId = process.env.CASHFREE_APP_ID?.trim();
  const secret = process.env.CASHFREE_SECRET_KEY?.trim();
  if (!appId || !secret) {
    throw new Error("Cashfree keys missing — set CASHFREE_APP_ID and CASHFREE_SECRET_KEY");
  }
  return new Cashfree(
    cashfreeMode() === "production" ? CFEnvironment.PRODUCTION : CFEnvironment.SANDBOX,
    appId,
    secret,
  );
}

/** Public HTTPS origin for Cashfree return_url / notify_url (must be live domain in prod). */
export function appBaseUrl() {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const app = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const pick =
    (site && /^https:\/\//i.test(site) ? site : null) ||
    (app && /^https:\/\//i.test(app) ? app : null) ||
    site ||
    app ||
    "https://cafetribeca.in";
  return pick.replace(/\/$/, "");
}

/** Cashfree customer_id: letters, digits, underscore, hyphen */
export function cashfreeCustomerId(clerkUserId: string) {
  return clerkUserId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 50) || `guest_${Date.now()}`;
}
