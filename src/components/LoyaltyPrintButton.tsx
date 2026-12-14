"use client";

export function LoyaltyPrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full bg-black px-4 py-2 text-xs font-extrabold text-white"
    >
      Print
    </button>
  );
}
