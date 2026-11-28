"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { brand } from "@/lib/brand";

type TicketRow = {
  code: string;
  eventLabel: string;
  checkedIn: boolean;
  qrDataUrl: string;
  ticketPageUrl: string;
  status: string;
};

export default function MyTicketsPage() {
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
          Show the QR at entry. Staff will scan it.
        </p>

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
          {tickets.map((t) => (
            <article
              key={t.code}
              className="rounded-[1.5rem] border border-line bg-bg-2 p-5 shadow-[var(--shadow)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl text-ink">{t.eventLabel}</h2>
                  <p className="mt-1 font-mono text-xs text-muted">{t.code}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${
                    t.checkedIn ? "bg-orange text-black" : "bg-green text-black"
                  }`}
                >
                  {t.checkedIn ? "Used" : "Valid"}
                </span>
              </div>
              <div className="mx-auto mt-5 w-fit rounded-2xl bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.qrDataUrl} alt={t.code} className="h-44 w-44" />
              </div>
              <Link
                href={t.ticketPageUrl}
                className="mt-4 block text-center text-sm font-bold text-pink"
              >
                Open full ticket →
              </Link>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
