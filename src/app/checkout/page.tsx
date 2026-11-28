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
  const { isSignedIn } = useAuth();
  const [phone, setPhone] = useState("");
  const [utr, setUtr] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [showOnline, setShowOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onBookVenue() {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter a valid phone / WhatsApp number");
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
          quantity: 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not book");
      if (data.waLink) {
        window.open(data.waLink, "_blank", "noopener,noreferrer");
      }
      router.push(`/my-tickets?booked=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmitOnlineProof() {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter a valid phone / WhatsApp number");
      return;
    }
    if (utr.trim().replace(/\s+/g, "").length < 6) {
      setError("Paste your UPI UTR / transaction ID");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.set("ticketType", ticketId);
      form.set("whatsapp", digits.slice(-10));
      form.set("utr", utr.trim());
      if (proof) form.set("proof", proof);
      const res = await fetch("/api/orders/submit-payment", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit");
      router.push("/my-tickets?submitted=1");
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
          Book
        </p>
        <h1 className="font-display mt-2 text-3xl tracking-tight text-ink">{ticket.name}</h1>
        <p className="mt-2 text-sm font-semibold text-muted">
          {ticket.day} · {ticket.date} · ₹{ticket.price}
        </p>

        <div className="mt-6 rounded-[1.25rem] border border-line bg-bg-2/80 p-4">
          <p className="text-sm font-semibold leading-relaxed text-muted">
            <span className="text-ink">Book now · pay at the venue.</span> We’re finishing our
            online payment gateway soon — your booking is safe. We keep your number so we can
            follow up. Track everything in{" "}
            <Link href="/my-tickets" className="text-pink underline-offset-2 hover:underline">
              My tickets
            </Link>
            .
          </p>
          <a
            href={brand.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex text-sm font-extrabold text-green"
          >
            Queries? WhatsApp {brand.phoneDisplay} →
          </a>
        </div>

        <label className="mt-6 block">
          <span className="text-xs font-bold tracking-wide text-green uppercase">
            Phone / WhatsApp
          </span>
          <input
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile"
            className="mt-2 w-full rounded-2xl border border-line bg-bg-2 px-4 py-3.5 text-sm text-ink outline-none focus:border-pink"
          />
          <span className="mt-1.5 block text-xs text-muted">
            Required — we’ll use this for your booking & follow-up.
          </span>
        </label>

        <div className="mt-6 space-y-3">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button
                type="button"
                className="w-full rounded-full border border-blue px-6 py-3.5 text-sm font-extrabold text-blue"
              >
                Login to book
              </button>
            </SignInButton>
          </Show>

          <button
            type="button"
            onClick={onBookVenue}
            disabled={loading || !isSignedIn}
            className="w-full rounded-full bg-green px-6 py-3.5 text-sm font-extrabold text-black transition hover:bg-orange disabled:opacity-40"
          >
            {loading && !showOnline ? "Booking…" : "Book now · pay at venue"}
          </button>

          {error ? <p className="text-sm font-semibold text-red">{error}</p> : null}

          <button
            type="button"
            onClick={() => setShowOnline((v) => !v)}
            className="w-full text-center text-sm font-bold text-muted hover:text-ink"
          >
            {showOnline ? "Hide online UPI" : "Or pay online with UPI (review)"}
          </button>
        </div>

        {showOnline ? (
          <div className="mt-6 space-y-4 border-t border-line pt-6">
            <UpiPayQr
              amount={ticket.price}
              note={`Tribeca Cafe · ${ticket.name} · ${ticketId.toUpperCase()}`}
            />
            <label className="block">
              <span className="text-xs font-bold tracking-wide text-blue uppercase">
                UPI UTR / transaction ID
              </span>
              <input
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="From PhonePe success screen"
                className="mt-2 w-full rounded-2xl border border-line bg-bg-2 px-4 py-3.5 font-mono text-sm text-ink outline-none focus:border-blue"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold tracking-wide text-orange uppercase">
                Screenshot (optional)
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setProof(e.target.files?.[0] ?? null)}
                className="mt-2 w-full text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-pink file:px-4 file:py-2 file:text-xs file:font-extrabold file:text-white"
              />
            </label>
            <button
              type="button"
              onClick={onSubmitOnlineProof}
              disabled={loading || !isSignedIn}
              className="w-full rounded-full border border-pink px-6 py-3.5 text-sm font-extrabold text-pink disabled:opacity-40"
            >
              {loading ? "Submitting…" : "Submit UPI for review"}
            </button>
          </div>
        ) : null}

        <Link
          href="/tickets"
          className="mt-8 block text-center text-sm font-bold text-muted hover:text-ink"
        >
          ← Back to tickets
        </Link>
        <p className="mt-3 text-center text-[11px] text-muted">
          {EVENTS.map((e) => e.name).join(" · ")}
        </p>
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
