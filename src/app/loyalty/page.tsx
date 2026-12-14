import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { LoyaltyCard } from "@/components/LoyaltyCard";
import { Nav } from "@/components/Nav";
import { brand } from "@/lib/brand";
import { LOYALTY_PRINT_PATH, LOYALTY_REWARDS, loyaltyPublicUrl } from "@/lib/loyalty";
import { makeLoyaltyQrDataUrl } from "@/lib/qr";

export const metadata: Metadata = {
  title: "Loyalty card · Tribeca Cafe Kompally",
  description:
    "Tribeca Cafe loyalty punch card — 12 visits, a gift every 3rd visit (10% off, free item, 20% off, big treat). Scan the card QR to explore Tribeca Cafe, Kompally.",
  openGraph: {
    title: "Loyalty · Tribeca Cafe",
    description:
      "12 visits · gift every 3rd. Pick up a punch card at the cafe — stamps are in person.",
    url: "https://cafetribeca.in/loyalty",
    type: "website",
  },
  alternates: { canonical: "https://cafetribeca.in/loyalty" },
};

async function LoyaltyBody() {
  await connection();
  const qrDataUrl = await makeLoyaltyQrDataUrl(loyaltyPublicUrl());

  return (
    <>
      <div className="mx-auto mt-8 max-w-[22rem]">
        <LoyaltyCard qrDataUrl={qrDataUrl} />
      </div>

      <section className="mt-8 space-y-3 rounded-2xl border border-line bg-bg-2 p-4">
        <h2 className="text-xs font-extrabold tracking-[0.14em] text-muted uppercase">
          Every 3rd visit
        </h2>
        <ul className="space-y-2">
          {LOYALTY_REWARDS.map((r) => (
            <li
              key={r.visit}
              className="flex items-baseline justify-between gap-3 text-sm font-bold"
            >
              <span className="text-ink">Visit {r.visit}</span>
              <span className="text-green">{r.label}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs font-semibold text-muted">
          Ask the team when you earn a reward. One stamp per visit · {brand.shortPlace}.
        </p>
      </section>

      <div className="mt-6 flex flex-col gap-2">
        <Link
          href="/visit"
          className="flex w-full items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-extrabold text-ink"
        >
          Visit guide
        </Link>
        <Link
          href="/tickets"
          className="flex w-full items-center justify-center rounded-full bg-green px-5 py-3 text-sm font-extrabold text-black"
        >
          Event tickets
        </Link>
        <Link
          href={LOYALTY_PRINT_PATH}
          className="flex w-full items-center justify-center rounded-full border border-line px-5 py-3 text-xs font-extrabold text-muted hover:text-ink"
        >
          Print cards
        </Link>
      </div>
    </>
  );
}

export default function LoyaltyPage() {
  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <div className="mx-auto max-w-md px-4 pt-28 pb-16">
        <p className="text-[11px] font-extrabold tracking-[0.22em] text-cinema-yellow uppercase">
          Loyalty
        </p>
        <h1 className="font-display mt-2 text-4xl tracking-tight text-ink">
          Punch card
        </h1>
        <p className="mt-3 text-sm font-semibold leading-relaxed text-muted">
          Same card at the cafe and online. Staff stamps visits by hand — the QR only
          opens this page so you can explore Tribeca.
        </p>

        <Suspense
          fallback={
            <div className="mx-auto mt-8 h-[28rem] max-w-[22rem] animate-pulse rounded-[1.35rem] bg-bg-2" />
          }
        >
          <LoyaltyBody />
        </Suspense>
      </div>
    </main>
  );
}
