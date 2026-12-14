import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { LoyaltyCard } from "@/components/LoyaltyCard";
import { LoyaltyPrintButton } from "@/components/LoyaltyPrintButton";
import { loyaltyPublicUrl } from "@/lib/loyalty";
import { makeLoyaltyQrDataUrl } from "@/lib/qr";

export const metadata: Metadata = {
  title: "Print loyalty cards · Tribeca Cafe",
  robots: { index: false, follow: false },
};

const COPIES = 4;

async function PrintSheet() {
  await connection();
  const qrDataUrl = await makeLoyaltyQrDataUrl(loyaltyPublicUrl());

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2 print:gap-3">
      {Array.from({ length: COPIES }, (_, i) => (
        <div
          key={i}
          className="break-inside-avoid rounded-2xl border border-dashed border-neutral-300 p-2 print:border-neutral-400"
        >
          <LoyaltyCard
            qrDataUrl={qrDataUrl}
            compact
            className="mx-auto max-w-[280px]"
          />
        </div>
      ))}
    </div>
  );
}

/** Browser print sheet — identical cards, one shared website QR. */
export default function LoyaltyPrintPage() {
  return (
    <main className="min-h-[100svh] bg-white text-black print:bg-white">
      <div className="mx-auto max-w-5xl px-4 py-6 print:max-w-none print:px-2 print:py-2">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div>
            <p className="text-xs font-extrabold tracking-wide text-neutral-500 uppercase">
              Print sheet
            </p>
            <h1 className="font-display text-2xl text-neutral-900">
              Tribeca loyalty cards
            </h1>
            <p className="mt-1 text-sm font-semibold text-neutral-500">
              Identical QR on every card → cafetribeca.in/loyalty
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/loyalty"
              className="rounded-full border border-neutral-300 px-4 py-2 text-xs font-extrabold text-neutral-800"
            >
              Back
            </Link>
            <LoyaltyPrintButton />
          </div>
        </div>

        <Suspense
          fallback={
            <p className="py-16 text-center text-sm font-semibold text-neutral-500">
              Preparing cards…
            </p>
          }
        >
          <PrintSheet />
        </Suspense>
      </div>
    </main>
  );
}
