"use client";

import { SignInButton, SignedIn, SignedOut, useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Nav } from "@/components/Nav";
import { getTicket, type TicketOptionId } from "@/lib/tickets";

const clerkReady = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

function isTicketId(v: string | null): v is TicketOptionId {
  return v === "folk" || v === "sundowner" || v === "weekend";
}

async function startPayment(ticketType: TicketOptionId) {
  const res = await fetch("/api/payments/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticketType, quantity: 1 }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Payment setup failed");

  if (data.demo) {
    throw new Error("Add Cashfree keys in .env to go live. Checkout UI is ready.");
  }

  if (data.paymentSessionId) {
    const { load } = await import("@cashfreepayments/cashfree-js");
    const cashfree = await load({ mode: data.mode || "sandbox" });
    await cashfree.checkout({
      paymentSessionId: data.paymentSessionId,
      redirectTarget: "_self",
    });
  }
}

function TicketSummary({ ticketId }: { ticketId: TicketOptionId }) {
  const ticket = getTicket(ticketId);
  return (
    <>
      <p className="text-xs tracking-[0.3em] text-brass uppercase">Checkout</p>
      <h1 className="font-display mt-3 text-4xl tracking-tight text-ink md:text-5xl">{ticket.name}</h1>
      <p className="mt-3 text-muted">
        {ticket.day} · {ticket.date} · ₹{ticket.price} / person
      </p>
      <div className="mt-10 rounded-[1.4rem] border border-line bg-bg-2 p-6">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">Ticket</span>
          <span className="text-ink">{ticket.name}</span>
        </div>
        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="text-muted">Amount</span>
          <span className="font-display text-2xl text-brass-hot">₹{ticket.price}</span>
        </div>
      </div>
    </>
  );
}

function CheckoutWithClerk({ ticketId }: { ticketId: TicketOptionId }) {
  const { isSignedIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onPay() {
    setLoading(true);
    setError(null);
    try {
      await startPayment(ticketId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8 space-y-4">
      <SignedOut>
        <SignInButton mode="modal">
          <button
            type="button"
            className="w-full rounded-full border border-brass/40 px-6 py-3.5 text-sm tracking-wide text-brass-hot transition hover:bg-brass/10"
          >
            Continue with phone OTP
          </button>
        </SignInButton>
      </SignedOut>
      <SignedIn>
        <p className="text-sm text-muted">Phone verified. Pay below.</p>
      </SignedIn>
      <button
        type="button"
        onClick={onPay}
        disabled={loading || !isSignedIn}
        className="w-full rounded-full bg-brass px-6 py-3.5 text-sm font-medium tracking-wide text-bg transition hover:bg-brass-hot disabled:cursor-not-allowed disabled:opacity-40"
      >
        {loading ? "Opening Cashfree…" : "Pay with Cashfree"}
      </button>
      {error ? <p className="text-sm text-ember">{error}</p> : null}
    </div>
  );
}

function CheckoutWithoutClerk({ ticketId }: { ticketId: TicketOptionId }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onPay() {
    setLoading(true);
    setError(null);
    try {
      await startPayment(ticketId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8 space-y-4">
      <p className="text-sm text-muted">Clerk keys not set — phone OTP unlocks after you add them.</p>
      <button
        type="button"
        onClick={onPay}
        disabled={loading}
        className="w-full rounded-full bg-brass px-6 py-3.5 text-sm font-medium tracking-wide text-bg transition hover:bg-brass-hot disabled:opacity-40"
      >
        {loading ? "Checking…" : "Pay with Cashfree"}
      </button>
      {error ? <p className="text-sm text-ember">{error}</p> : null}
    </div>
  );
}

function CheckoutInner() {
  const params = useSearchParams();
  const raw = params.get("ticket");
  const ticketId: TicketOptionId = isTicketId(raw) ? raw : "weekend";

  return (
    <main className="relative min-h-[100svh]">
      <Nav />
      <div className="mx-auto max-w-xl px-5 pt-28 pb-16 md:px-8">
        <TicketSummary ticketId={ticketId} />
        {clerkReady ? (
          <CheckoutWithClerk ticketId={ticketId} />
        ) : (
          <CheckoutWithoutClerk ticketId={ticketId} />
        )}
        <Link href="/#tickets" className="mt-6 block text-center text-sm text-muted hover:text-ink">
          ← Change ticket
        </Link>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-10 text-muted">Loading…</div>}>
      <CheckoutInner />
    </Suspense>
  );
}
