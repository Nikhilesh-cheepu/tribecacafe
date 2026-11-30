/** Clerk publicMetadata.role + optional env allowlists */

export type AppRole = "admin" | "staff";

type RoleUser = {
  id: string;
  publicMetadata?: Record<string, unknown> | null;
} | null | undefined;

function parseIds(raw: string | undefined) {
  return (raw || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function envAdminIds() {
  return parseIds(process.env.NEXT_PUBLIC_ADMIN_USER_IDS || process.env.ADMIN_USER_IDS);
}

function envStaffIds() {
  return parseIds(process.env.NEXT_PUBLIC_STAFF_USER_IDS || process.env.STAFF_USER_IDS);
}

/** Full cafe admin — CMS, content, events, door, approvals. */
export function isAdminUser(user: RoleUser) {
  return getAppRole(user) === "admin";
}

/** Door + ticket approvals (includes admins). */
export function isStaffUser(user: RoleUser) {
  const role = getAppRole(user);
  return role === "admin" || role === "staff";
}

export function getAppRole(user: RoleUser): AppRole | null {
  if (!user) return null;
  const meta = user.publicMetadata?.role;
  if (meta === "admin") return "admin";
  if (meta === "staff") return "staff";
  if (envAdminIds().includes(user.id)) return "admin";
  if (envStaffIds().includes(user.id)) return "staff";
  return null;
}

export function parseTicketCodeFromScan(raw: string) {
  const text = raw.trim();
  try {
    const url = new URL(text);
    const code = url.searchParams.get("code");
    if (code) return code.toUpperCase();
  } catch {
    // not a URL
  }
  const match = text.match(/TC-[A-Z0-9]+/i);
  if (match) return match[0].toUpperCase();
  if (/^[A-Z0-9-]{6,}$/i.test(text)) return text.toUpperCase();
  return text.toUpperCase();
}
