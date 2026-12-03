/** Normalize Indian mobile / WhatsApp to last 10 digits. */
export function normalizeWa(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 10) return null;
  return digits.slice(-10);
}

/** Guest display name for tickets / admin (2–80 chars). */
export function normalizeGuestName(raw: unknown): string | null {
  const s = String(raw ?? "")
    .trim()
    .replace(/\s+/g, " ");
  if (s.length < 2) return null;
  if (s.length > 80) return s.slice(0, 80);
  return s;
}