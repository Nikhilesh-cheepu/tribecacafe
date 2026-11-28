import { brand } from "@/lib/brand";

/** Build a PhonePe / GPay / any-UPI deep link with amount */
export function buildUpiPayLink(input: { amount: number; note: string }) {
  const params = new URLSearchParams({
    pa: brand.upi.pa,
    pn: brand.upi.pn,
    am: input.amount.toFixed(2),
    cu: "INR",
    tn: input.note.slice(0, 80),
  });
  return `upi://pay?${params.toString()}`;
}
