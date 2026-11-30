"use client";

import { Show, SignInButton, useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { absoluteUrl, shareOrCopy } from "@/lib/share";
import { TicketsSwipe } from "./TicketsSwipe";

type TicketRow = {
  kind: "ticket" | "pending" | "rejected" | "donation";
  orderId: string;
  code: string | null;
  eventLabel: string;
  checkedIn: boolean;
  qrDataUrl: string | null;
  ticketPageUrl: string | null;
  status: string;
  amount: number;
};

type Tab = "book" | "mine";

function TicketCard({ t, compact }: { t: TicketRow; compact?: boolean }) {
  const isDonation = t.kind === "donation" || t.eventLabel === "Meal donation";
  const used = Boolean(t.checkedIn);
  const paymentPending =
    t.status === "pay_at_venue" || t.status === "pending" || t.status === "pending_review";
  const badge = used
    ? { label: "Checked in", className: "bg-orange text-black" }
    : t.status === "pending"
      ? { label: "Pay online", className: "bg-blue text-white" }
      : paymentPending
        ? { label: "Payment pending", className: "bg-blue text-white" }
        : isDonation
          ? { label: "Donated", className: "bg-green text-black" }
          : { label: "Paid", className: "bg-green text-black" };

  if (compact) {
    return (
      <article className="flex items-center justify-between gap-2 rounded-lg border border-line/80 bg-bg-2/80 px-3 py-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{t.eventLabel}</p>
          <p className="text-[10px] font-semibold text-muted">
            ₹{t.amount}
            {t.code ? ` · ${t.code}` : ""}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${badge.className}`}>
          {badge.label}
        </span>
      </article>
    );
  }

  return (
    <article className="rounded-xl border border-line bg-bg-2 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-lg text-ink">{t.eventLabel}</h3>
          {t.code ? <p className="mt-0.5 font-mono text-[10px] text-muted">{t.code}</p> : null}
          <p className="mt-0.5 text-xs font-bold text-muted">₹{t.amount}</p>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${badge.className}`}>
          {badge.label}
        </span>
      </div>
      {isDonation && t.status === "paid" ? (
        <p className="mt-1.5 text-[11px] font-bold text-muted">Thank you — meal gift recorded</p>
      ) : null}
      {paymentPending && !used ? (
        <p className="mt-1.5 text-[11px] font-bold text-muted">
          {isDonation
            ? "Complete payment to finish donation"
            : t.status === "pending"
              ? "Complete Cashfree payment to unlock QR"
              : t.status === "pay_at_venue"
                ? "Pay at venue"
                : "Awaiting confirmation"}
        </p>
      ) : null}

      {t.qrDataUrl && !used ? (
        <div className="mx-auto mt-2 w-fit rounded-lg bg-white p-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={t.qrDataUrl} alt={t.code || "ticket"} className="h-28 w-28" />
        </div>
      ) : null}

      {used ? (
        <p className="mt-2 text-center text-[11px] font-bold text-orange">
          QR disabled · already checked in
        </p>
      ) : null}

      {t.ticketPageUrl && !used ? (
        <div className="mt-2 flex items-center justify-center gap-3">
          <Link href={t.ticketPageUrl} className="text-[11px] font-bold text-pink">
            Open ticket →
          </Link>
          <button
            type="button"
            className="text-[11px] font-bold text-muted transition hover:text-ink"
            onClick={() => {
              const url = absoluteUrl(t.ticketPageUrl!);
              void shareOrCopy({
                title: t.eventLabel,
                text: `My Tribeca ticket${t.code ? ` · ${t.code}` : ""}`,
                url,
              }).catch(() => {});
            }}
          >
            Share
          </button>
        </div>
      ) : null}
    </article>
  );
}

function HubInner() {
  const params = useSearchParams();
  const booked = params.get("booked") === "1";
  const { isSignedIn } = useAuth();
  const [tab, setTab] = useState<Tab>(
    booked || params.get("tab") === "mine" || params.get("tab") === "upcoming"
      ? "mine"
      : "book",
  );
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pastOpen, setPastOpen] = useState(false);

  useEffect(() => {
    if (booked || params.get("tab") === "mine" || params.get("tab") === "upcoming") {
      setTab("mine");
    }
  }, [params, booked]);

  useEffect(() => {
    if (tab !== "mine" || !isSignedIn) {
      if (!isSignedIn) setTickets([]);
      return;
    }
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/tickets/mine");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load");
        if (!cancelled) setTickets(data.tickets || []);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [tab, isSignedIn]);

  const { upcoming, past, donations } = useMemo(() => {
    const up: TicketRow[] = [];
    const pa: TicketRow[] = [];
    const donations: TicketRow[] = [];
    for (const t of tickets) {
      if (t.kind === "donation" || (t.eventLabel === "Meal donation" && t.status === "paid")) {
        donations.push(t);
        continue;
      }
      if (t.kind === "pending" && t.eventLabel === "Meal donation") {
        donations.push(t);
        continue;
      }
      if (t.kind !== "ticket") {
        up.push(t);
        continue;
      }
      if (t.checkedIn) pa.push(t);
      else up.push(t);
    }
    return { upcoming: up, past: pa, donations };
  }, [tickets]);

  return (
    <div className="mx-auto flex h-[100svh] w-full max-w-md flex-col overflow-hidden px-3 pt-[max(6.75rem,calc(env(safe-area-inset-top)+5.75rem))] pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <div className="relative z-10 flex shrink-0 rounded-full border border-line bg-bg-2 p-0.5">
        {(
          [
            { id: "book" as const, label: "Book" },
            { id: "mine" as const, label: "My tickets" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-full px-3 py-2 text-xs font-extrabold transition ${
              tab === t.id ? "bg-green text-black" : "text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "book" ? (
        <div className="mt-2 flex min-h-0 flex-1 flex-col">
          <TicketsSwipe embedded />
        </div>
      ) : (
        <div className="mt-3 min-h-0 flex-1 space-y-4 overflow-y-auto pb-2">
          {booked ? (
            <p className="rounded-xl border border-blue/35 bg-blue/10 px-3 py-2 text-xs font-semibold text-blue">
              Saved. Payment pending — pay at Tribeca when you arrive.
            </p>
          ) : null}

          <Show when="signed-out">
            <div className="rounded-xl border border-line bg-bg-2 p-5 text-center">
              <p className="text-sm font-semibold text-muted">Login to see your tickets</p>
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="mt-3 rounded-full bg-pink px-5 py-2 text-sm font-extrabold text-white"
                >
                  Login
                </button>
              </SignInButton>
            </div>
          </Show>

          <Show when="signed-in">
            {loading ? <p className="text-sm text-muted">Loading…</p> : null}
            {error ? <p className="text-sm font-semibold text-red">{error}</p> : null}

            {!loading && !error ? (
              <>
                <div>
                  <p className="text-[10px] font-extrabold tracking-[0.24em] text-green uppercase">
                    Upcoming
                  </p>
                  <div className="mt-2 space-y-2">
                    {upcoming.length === 0 ? (
                      <p className="text-xs font-semibold text-muted">No upcoming tickets</p>
                    ) : (
                      upcoming.map((t) => <TicketCard key={t.code || t.orderId} t={t} />)
                    )}
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setPastOpen((v) => !v)}
                    className="flex w-full items-center justify-between"
                  >
                    <p className="text-[10px] font-extrabold tracking-[0.24em] text-muted uppercase">
                      Past · {past.length}
                    </p>
                    <span className="text-[11px] font-bold text-muted">
                      {pastOpen ? "Hide" : "Show"}
                    </span>
                  </button>
                  {pastOpen ? (
                    <div className="mt-2 space-y-1.5">
                      {past.length === 0 ? (
                        <p className="text-xs font-semibold text-muted">No past tickets</p>
                      ) : (
                        past.map((t) => (
                          <TicketCard key={t.code || t.orderId} t={t} compact />
                        ))
                      )}
                    </div>
                  ) : null}
                </div>

                <div>
                  <p className="text-[10px] font-extrabold tracking-[0.24em] text-green uppercase">
                    Donations
                  </p>
                  <div className="mt-2 space-y-2">
                    {donations.length === 0 ? (
                      <p className="text-xs font-semibold text-muted">
                        No donations yet ·{" "}
                        <Link href="/donate" className="text-green hover:underline">
                          Give a meal
                        </Link>
                      </p>
                    ) : (
                      donations.map((t) => <TicketCard key={t.orderId} t={t} compact />)
                    )}
                  </div>
                </div>

                <Link
                  href="/account"
                  className="block text-center text-[11px] font-bold text-muted hover:text-ink"
                >
                  Account & settings →
                </Link>
              </>
            ) : null}
          </Show>
        </div>
      )}
    </div>
  );
}

export function TicketsHub() {
  return (
    <Suspense fallback={<div className="px-4 pt-28 text-muted">Loading…</div>}>
      <HubInner />
    </Suspense>
  );
}
