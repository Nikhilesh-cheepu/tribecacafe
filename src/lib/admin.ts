/** Clerk publicMetadata.role === "admin" OR user id in ADMIN_USER_IDS */
export function isAdminUser(user: {
  id: string;
  publicMetadata?: Record<string, unknown> | null;
} | null | undefined) {
  if (!user) return false;
  if (user.publicMetadata?.role === "admin") return true;
  const allow = (process.env.NEXT_PUBLIC_ADMIN_USER_IDS || process.env.ADMIN_USER_IDS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return allow.includes(user.id);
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
