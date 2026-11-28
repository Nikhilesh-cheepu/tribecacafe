"use client";

import { Show, SignInButton, useAuth } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Nav } from "@/components/Nav";
import { UpiPayQr } from "@/components/UpiPayQr";
import { brand } from "@/lib/brand";
import { EVENTS, WEEKEND, getEvent, type TicketOptionId } from "@/lib/tickets";

function isTicketId(v: string | null): v is TicketOptionId {
  return v === "folk" || v === "sundowner" || v === "weekend";
}

function ticketMeta(id: TicketOptionId) {
  if (id === "weekend") {
    return { name: WEEKEND.name, day: WEEKEND.days, date: "5–6 Dec", price: WEEKEND.price };
  }
  const e = getEvent(id);
  return { name: e.name, day: e.day, date: e.date, price: e.price };
}

function CheckoutBody() {
  const router = useRouter();
  const params = useSearchParams();
  const raw = params.get("ticket");
  const ticketId: TicketOptionId = isTicketId(raw) ? raw : "folk";
  const ticket = ticketMeta(ticketId);
  const { isSignedIn, userId } = useAuth();
  const [whatsapp, setWhatsapp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onPaid() {
    const digits = whatsapp.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter a valid WhatsApp number");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tickets/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketType: ticketId,
          whatsapp: digits.slice(-10),
          quantity: 1,
          clerkUserId: userId,
          paymentRef: `upi_${Date.now()}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create ticket");

      if (data.waLink) {
        window.open(data.waLink, "_blank", "noopener,noreferrer");
      }
      router.push(`/ticket/${data.code}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-[100svh] bg-bg">
      <Nav />
      <div className="mx-auto max-w-md px-4 pt-24 pb-16">
        <Image src={brand.logoWhite} alt="" width={56} height={84} className="h-12 w-auto" />
        <p className="mt-6 text-[11px] font-bold tracking-[0.22em] text-orange uppercase">
          Checkout
        </p>
        <h1 className="font-display mt-2 text-3xl tracking-tight text-ink">{ticket.name}</h1>
        <p className="mt-2 text-sm font-semibold text-muted">
          {ticket.day} · {ticket.date}
        </p>

        <div className="mt-8">
          <UpiPayQr amount={ticket.price} note={`Tribeca Cafe · ${ticket.name}`} />
        </div>

        <p className="mt-4 text-center text-sm font-semibold text-muted">
          Pay ₹{ticket.price} on UPI, then confirm below for your entry QR.
        </p>

        <label className="mt-6 block">
          <span className="text-xs font-bold tracking-wide text-green uppercase">
            WhatsApp number
          </span>
          <input
            inputMode="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="10-digit mobile"
            className="mt-2 w-full rounded-2xl border border-line bg-bg-2 px-4 py-3.5 text-sm text-ink outline-none focus:border-pink"
          />
          <span className="mt-1.5 block text-xs text-muted">
            We open WhatsApp with your ticket QR so you can save it.
          </span>
        </label>

        <div className="mt-6 space-y-3">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button
                type="button"
                className="w-full rounded-full border border-blue px-6 py-3.5 text-sm font-extrabold text-blue"
              >
                Login to continue
              </button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <p className="text-sm font-semibold text-muted">Logged in · pay QR, then confirm</p>
          </Show>

          <button
            type="button"
            onClick={onPaid}
            disabled={loading || !isSignedIn}
            className="w-full rounded-full bg-green px-6 py-3.5 text-sm font-extrabold text-black transition hover:bg-orange disabled:opacity-40"
          >
            {loading ? "Creating ticket…" : "I've paid — get my ticket"}
          </button>

          {error ? <p className="text-sm font-semibold text-red">{error}</p> : null}

          <Link href="/tickets" className="block text-center text-sm font-bold text-muted hover:text-ink">
            ← Back to tickets
          </Link>
          <p className="text-center text-[11px] text-muted">
            {EVENTS.map((e) => e.name).join(" · ")}
          </p>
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
