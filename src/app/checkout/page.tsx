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
  const [whatsapp, setWhatsapp] = useState("");
  const [utr, setUtr] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmitProof() {
    const digits = whatsapp.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter a valid WhatsApp number");
      return;
    }
    if (utr.trim().replace(/\s+/g, "").length < 6) {
      setError("Paste your UPI UTR / transaction ID from PhonePe");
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
          Checkout
        </p>
        <h1 className="font-display mt-2 text-3xl tracking-tight text-ink">{ticket.name}</h1>
        <p className="mt-2 text-sm font-semibold text-muted">
          {ticket.day} · {ticket.date}
        </p>

        <div className="mt-6 rounded-[1.25rem] border border-line bg-bg-2/80 p-4">
          <p className="text-sm font-semibold leading-relaxed text-muted">
            We’re working on our payment gateway soon — don’t worry, your money is safe. Pay with
            UPI below, then share UTR (and optional screenshot). After we approve, your ticket QR
            shows in{" "}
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

        <div className="mt-6">
          <UpiPayQr
            amount={ticket.price}
            note={`Tribeca Cafe · ${ticket.name} · ${ticketId.toUpperCase()}`}
          />
        </div>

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
        </label>

        <label className="mt-4 block">
          <span className="text-xs font-bold tracking-wide text-blue uppercase">
            UPI UTR / transaction ID
          </span>
          <input
            value={utr}
            onChange={(e) => setUtr(e.target.value)}
            placeholder="From PhonePe payment success"
            className="mt-2 w-full rounded-2xl border border-line bg-bg-2 px-4 py-3.5 font-mono text-sm text-ink outline-none focus:border-blue"
          />
        </label>

        <label className="mt-4 block">
          <span className="text-xs font-bold tracking-wide text-orange uppercase">
            Payment screenshot (optional)
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setProof(e.target.files?.[0] ?? null)}
            className="mt-2 w-full text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-pink file:px-4 file:py-2 file:text-xs file:font-extrabold file:text-white"
          />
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

          <button
            type="button"
            onClick={onSubmitProof}
            disabled={loading || !isSignedIn}
            className="w-full rounded-full bg-green px-6 py-3.5 text-sm font-extrabold text-black transition hover:bg-orange disabled:opacity-40"
          >
            {loading ? "Submitting…" : "Submit payment for review"}
          </button>

          {error ? <p className="text-sm font-semibold text-red">{error}</p> : null}

          <p className="text-center text-xs font-semibold text-muted">
            Check status anytime in{" "}
            <Link href="/my-tickets" className="text-ink underline-offset-2 hover:underline">
              My tickets
            </Link>
            .
          </p>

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
