"use client";

import { Show, SignInButton, useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Nav } from "@/components/Nav";
import {
  BOTH_EVENTS_SAVE,
  COUPLE_NOTE,
  WEEKEND,
  getEvent,
  isTicketOptionId,
  parseTicketOption,
  ticketLabel,
  ticketPrice,
  type TicketOptionId,
} from "@/lib/tickets";

function ticketMeta(id: TicketOptionId) {
  const { eventId, mode } = parseTicketOption(id);
  if (eventId === "weekend") {
    return {
      name: ticketLabel(id),
      line: `${WEEKEND.days} · save ₹${BOTH_EVENTS_SAVE}`,
      couple: mode === "couple",
      price: ticketPrice(id),
    };
  }
  const e = getEvent(eventId);
  return {
    name: ticketLabel(id),
    line: `${e.day} · ${e.date}`,
    couple: mode === "couple",
    price: ticketPrice(id),
  };
}

function CheckoutBody() {
  const router = useRouter();
  const params = useSearchParams();
  const raw = params.get("ticket");
  const ticketId: TicketOptionId = isTicketOptionId(raw) ? raw : "folk";
  const ticket = ticketMeta(ticketId);
  const initialQty = Math.min(10, Math.max(1, Number(params.get("qty") || 1) || 1));
  const { isSignedIn } = useAuth();
  const [phone, setPhone] = useState("");
  const [qty, setQty] = useState(initialQty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = useMemo(() => ticket.price * qty, [ticket.price, qty]);

  async function onBook() {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter WhatsApp number");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/orders/book-venue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketType: ticketId,
          whatsapp: digits.slice(-10),
          quantity: qty,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not book");
      router.push("/tickets?tab=mine&booked=1");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-[100svh] bg-bg">
      <Nav />
      <div className="mx-auto max-w-md px-4 pt-24 pb-12">
        <p className="text-[11px] font-bold tracking-[0.22em] text-orange uppercase">Buy now</p>
        <h1 className="font-display mt-2 text-3xl tracking-tight text-ink">{ticket.name}</h1>
        <p className="mt-2 text-sm font-bold text-muted">
          {ticket.line} · ₹{ticket.price} each
        </p>
        {ticket.couple ? (
          <p className="mt-2 text-xs font-bold text-orange">{COUPLE_NOTE}</p>
        ) : null}

        <div className="mt-5">
          <p className="text-[10px] font-extrabold tracking-[0.2em] text-muted uppercase">
            Quantity
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setQty(n)}
                className={`min-w-[2.5rem] rounded-full px-3 py-1.5 text-sm font-extrabold transition ${
                  qty === n
                    ? "bg-blue text-white"
                    : "border border-line bg-bg-2 text-muted hover:text-ink"
                }`}
              >
                {n}
              </button>
            ))}
            <div className="flex items-center gap-1 rounded-full border border-line bg-bg-2 px-1">
              <button
                type="button"
                disabled={qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold disabled:opacity-30"
              >
                −
              </button>
              <span className="min-w-[1.25rem] text-center text-sm font-extrabold">{qty}</span>
              <button
                type="button"
                disabled={qty >= 10}
                onClick={() => setQty((q) => Math.min(10, q + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold disabled:opacity-30"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm font-semibold text-muted">
          Pay at venue. Saves to My tickets as payment pending.
        </p>

        <label className="mt-5 block">
          <span className="text-xs font-bold tracking-wide text-green uppercase">
            WhatsApp number
          </span>
          <input
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile"
            className="mt-2 w-full rounded-2xl border border-line bg-bg-2 px-4 py-3 text-sm text-ink outline-none focus:border-pink"
          />
        </label>

        <div className="mt-5 space-y-3">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button
                type="button"
                className="w-full rounded-full border border-blue px-6 py-3 text-sm font-extrabold text-blue"
              >
                Login to buy
              </button>
            </SignInButton>
          </Show>

          <button
            type="button"
            onClick={onBook}
            disabled={loading || !isSignedIn}
            className="w-full rounded-full bg-green px-6 py-3.5 text-sm font-extrabold text-black transition hover:bg-orange disabled:opacity-40"
          >
            {loading ? "Saving…" : `Buy · ₹${total} · pay at venue`}
          </button>

          {error ? <p className="text-sm font-semibold text-red">{error}</p> : null}

          <Link href="/tickets" className="block text-center text-sm font-bold text-muted hover:text-ink">
            ← Back
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-10 text-muted">Loading…</div>}>
      <CheckoutBody />
    </Suspense>
  );
}
