"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { brand } from "@/lib/brand";

type TicketRow = {
  kind: "ticket" | "pending" | "rejected";
  orderId: string;
  code: string | null;
  eventLabel: string;
  checkedIn: boolean;
  qrDataUrl: string | null;
  ticketPageUrl: string | null;
  status: string;
  amount: number;
  utr: string | null;
};

function MyTicketsInner() {
  const params = useSearchParams();
  const submitted = params.get("submitted") === "1";
  const booked = params.get("booked") === "1";
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/tickets/mine");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load");
        setTickets(data.tickets || []);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <div className="mx-auto max-w-md px-4 pt-24 pb-16">
        <Image src={brand.logoWhite} alt="" width={56} height={84} className="h-12 w-auto" />
        <p className="mt-6 text-[11px] font-bold tracking-[0.22em] text-blue uppercase">
          Your panel
        </p>
        <h1 className="font-display mt-2 text-3xl tracking-tight text-ink">My tickets</h1>
        <p className="mt-2 text-sm font-semibold text-muted">
          All booking status lives here — pay at venue, under review, valid QR, or used.
        </p>

        {booked ? (
          <p className="mt-4 rounded-2xl border border-green/40 bg-green/10 px-4 py-3 text-sm font-semibold text-green">
            Booked. Pay at Tribeca Cafe and show your QR at the door.
          </p>
        ) : null}
        {submitted ? (
          <p className="mt-4 rounded-2xl border border-orange/40 bg-orange/10 px-4 py-3 text-sm font-semibold text-orange">
            Online UPI submitted. We’ll verify and update status here.
          </p>
        ) : null}

        <a
          href={brand.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex text-sm font-extrabold text-green"
        >
          WhatsApp us · {brand.phoneDisplay} →
        </a>

        {loading ? <p className="mt-8 text-sm text-muted">Loading…</p> : null}
        {error ? <p className="mt-8 text-sm font-semibold text-red">{error}</p> : null}

        {!loading && !error && tickets.length === 0 ? (
          <div className="mt-8 rounded-[1.25rem] border border-line bg-bg-2 p-6 text-center">
            <p className="text-sm font-semibold text-muted">No tickets yet</p>
            <Link
              href="/tickets"
              className="mt-4 inline-flex rounded-full bg-pink px-5 py-2.5 text-sm font-extrabold text-white"
            >
              Book tickets
            </Link>
          </div>
        ) : null}

        <div className="mt-8 space-y-5">
          {tickets.map((t) => {
            if (t.kind === "pending") {
              return (
                <article
                  key={t.orderId}
                  className="rounded-[1.5rem] border border-orange/40 bg-bg-2 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl text-ink">{t.eventLabel}</h2>
                      <p className="mt-1 text-sm font-semibold text-muted">₹{t.amount}</p>
                      {t.utr ? (
                        <p className="mt-1 font-mono text-[11px] text-muted">UTR · {t.utr}</p>
                      ) : null}
                    </div>
                    <span className="rounded-full bg-orange px-3 py-1 text-[11px] font-extrabold text-black">
                      Under review
                    </span>
                  </div>
                  <p className="mt-4 text-sm font-semibold text-muted">
                    We’re confirming your UPI payment. Your entry QR will appear here once approved.
                  </p>
                </article>
              );
            }

            if (t.kind === "rejected") {
              return (
                <article
                  key={t.orderId}
                  className="rounded-[1.5rem] border border-red/40 bg-bg-2 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-2xl text-ink">{t.eventLabel}</h2>
                    <span className="rounded-full bg-red px-3 py-1 text-[11px] font-extrabold text-white">
                      Needs help
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-muted">
                    We couldn’t verify this payment. WhatsApp {brand.phoneDisplay} with your UTR.
                  </p>
                </article>
              );
            }

            const payAtVenue = t.status === "pay_at_venue";
            const badge = t.checkedIn
              ? { label: "Used", className: "bg-orange text-black" }
              : payAtVenue
                ? { label: "Pay at venue", className: "bg-blue text-white" }
                : { label: "Valid", className: "bg-green text-black" };

            return (
              <article
                key={t.code || t.orderId}
                className="rounded-[1.5rem] border border-line bg-bg-2 p-5 shadow-[var(--shadow)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl text-ink">{t.eventLabel}</h2>
                    <p className="mt-1 font-mono text-xs text-muted">{t.code}</p>
                    <p className="mt-1 text-sm font-semibold text-muted">₹{t.amount}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${badge.className}`}>
                    {badge.label}
                  </span>
                </div>
                {payAtVenue && !t.checkedIn ? (
                  <p className="mt-3 text-sm font-semibold text-muted">
                    Show this QR at Tribeca. Pay ₹{t.amount} at the venue, then enter.
                  </p>
                ) : null}
                {t.qrDataUrl ? (
                  <div className="mx-auto mt-5 w-fit rounded-2xl bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.qrDataUrl} alt={t.code || "ticket"} className="h-44 w-44" />
                  </div>
                ) : null}
                {t.ticketPageUrl ? (
                  <Link
                    href={t.ticketPageUrl}
                    className="mt-4 block text-center text-sm font-bold text-pink"
                  >
                    Open full ticket →
                  </Link>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}

export default function MyTicketsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-muted">Loading…</div>}>
      <MyTicketsInner />
    </Suspense>
  );
}
