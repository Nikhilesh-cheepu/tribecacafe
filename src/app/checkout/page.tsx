"use client";

import { load } from "@cashfreepayments/cashfree-js";
import { Show, SignInButton, useAuth, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Nav } from "@/components/Nav";
import { isAdminUser } from "@/lib/admin";
import {
  BOTH_EVENTS_SAVE,
  COUPLE_NOTE,
  SINGLE_NOTE,
  EVENTS,
  WEEKEND,
  adminPayPrice,
  cartTicketCount,
  formatTicketPrice,
  getEvent,
  isTicketOptionId,
  parseCart,
  parseTicketOption,
  ticketLabel,
  ticketPrice,
  type CatalogEvent,
} from "@/lib/tickets";

function ticketMeta(id: string, catalog: CatalogEvent[]) {
  const cart = parseCart(id);
  if (cart) {
    const e = cart.eventId === "weekend" ? null : getEvent(cart.eventId, catalog);
    return {
      name: ticketLabel(id, catalog),
      line:
        cart.eventId === "weekend"
          ? `${WEEKEND.days} · save ₹${BOTH_EVENTS_SAVE}`
          : e
            ? `${e.day} · ${e.date}`
            : cart.eventId,
      couple: cart.coupleQty > 0,
      single: cart.singleQty > 0,
      price: ticketPrice(id, catalog),
      cart,
      unitPrice: false as const,
    };
  }
  const { eventId, mode } = parseTicketOption(id);
  if (eventId === "weekend") {
    return {
      name: ticketLabel(id, catalog),
      line: `${WEEKEND.days} · save ₹${BOTH_EVENTS_SAVE}`,
      couple: mode === "couple",
      single: mode === "single",
      price: ticketPrice(id, catalog),
      cart: null,
      unitPrice: true as const,
    };
  }
  const e = getEvent(eventId, catalog);
  return {
    name: ticketLabel(id, catalog),
    line: e ? `${e.day} · ${e.date}` : eventId,
    couple: mode === "couple",
    single: mode === "single",
    price: ticketPrice(id, catalog),
    cart: null,
    unitPrice: true as const,
  };
}

function CheckoutBody() {
  const router = useRouter();
  const params = useSearchParams();
  const raw = params.get("ticket");
  const ticketId = isTicketOptionId(raw) ? raw : "folk";
  const [catalog, setCatalog] = useState<CatalogEvent[]>(EVENTS);
  const ticket = ticketMeta(ticketId, catalog);
  const initialQty = Math.min(10, Math.max(1, Number(params.get("qty") || 1) || 1));
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const admin = isAdminUser(user);
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [qty, setQty] = useState(initialQty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cashfreeRef = useRef<Awaited<ReturnType<typeof load>> | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/events");
        const data = await res.json();
        if (!cancelled && Array.isArray(data.events) && data.events.length) {
          setCatalog(data.events);
        }
      } catch {
        /* seed */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const listTotal = useMemo(() => {
    if (ticket.cart) return ticket.price;
    return ticket.price * qty;
  }, [ticket.price, ticket.cart, qty]);

  const pricing = useMemo(
    () => adminPayPrice(listTotal, admin),
    [listTotal, admin],
  );
  const total = pricing.payPrice;

  async function ensureCashfree(mode: "sandbox" | "production") {
    if (!cashfreeRef.current) {
      cashfreeRef.current = await load({ mode });
    }
    return cashfreeRef.current;
  }

  async function verifyPaid(orderId: string) {
    const res = await fetch("/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not verify payment");
    return data as { paid: boolean; status: string };
  }

  function validateGuestFields() {
    const name = guestName.trim().replace(/\s+/g, " ");
    const digits = phone.replace(/\D/g, "");
    if (name.length < 2) {
      setError("Enter your name");
      return null;
    }
    if (digits.length < 10) {
      setError("Enter WhatsApp number");
      return null;
    }
    return { name, wa: digits.slice(-10) };
  }

  async function onPayOnline() {
    const fields = validateGuestFields();
    if (!fields) return;
    setLoading(true);
    setError(null);
    try {
      if (listTotal <= 0) {
        const res = await fetch("/api/orders/free-book", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ticketType: ticketId,
            holderName: fields.name,
            whatsapp: fields.wa,
            quantity: qty,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not book free tickets");
        router.push("/tickets?tab=mine&booked=1");
        return;
      }

      const res = await fetch("/api/payments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketType: ticketId,
          holderName: fields.name,
          whatsapp: fields.wa,
          quantity: qty,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start payment");

      const cashfree = await ensureCashfree(
        data.env === "production" ? "production" : "sandbox",
      );
      if (!cashfree) throw new Error("Payment UI failed to load");

      const result = (await cashfree.checkout({
        paymentSessionId: data.paymentSessionId,
        redirectTarget: "_modal",
      })) as {
        error?: unknown;
        redirect?: boolean;
        paymentDetails?: unknown;
      };

      if (result.error) {
        setError("Payment was not completed. You can try again.");
        return;
      }
      if (result.redirect) return;

      if (result.paymentDetails) {
        const verified = await verifyPaid(data.orderId);
        if (verified.paid) {
          router.push(`/checkout/success?order_id=${encodeURIComponent(data.cashfreeOrderId)}`);
          return;
        }
        setError(`Payment status: ${verified.status}. If money was deducted, wait a moment then check My tickets.`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function onPayAtVenue() {
    const fields = validateGuestFields();
    if (!fields) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/orders/book-venue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketType: ticketId,
          holderName: fields.name,
          whatsapp: fields.wa,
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
    <main className="relative h-[100svh] overflow-hidden bg-bg">
      <Nav />
      <div className="mx-auto flex h-full max-w-md flex-col justify-center px-4 pt-16 pb-6">
        <p className="text-[10px] font-bold tracking-[0.22em] text-orange uppercase">Buy now</p>
        <h1 className="font-display mt-1 text-2xl tracking-tight text-ink">{ticket.name}</h1>
        <p className="mt-1 text-sm font-bold text-muted">
          {ticket.line}
          {ticket.cart
            ? ` · ${formatTicketPrice(ticket.price)} total`
            : ` · ${formatTicketPrice(ticket.price)} each`}
        </p>

        <section className="mt-3 rounded-2xl border border-line bg-bg-2 px-3.5 py-3">
          <div className="flex items-center justify-between text-sm font-semibold text-muted">
            <span>Subtotal</span>
            <span className="text-ink">{formatTicketPrice(pricing.listPrice)}</span>
          </div>
          {admin && pricing.discount > 0 ? (
            <div className="mt-1.5 flex items-center justify-between text-sm font-semibold text-green">
              <span>Admin discount</span>
              <span>−₹{pricing.discount}</span>
            </div>
          ) : null}
          <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-sm font-extrabold text-ink">
            <span>{listTotal <= 0 ? "To pay" : "Pay now"}</span>
            <span>{formatTicketPrice(total)}</span>
          </div>
          {admin && listTotal > 0 ? (
            <p className="mt-1.5 text-[10px] font-bold text-muted">
              Admin checkout · list price shown, you pay ₹1
            </p>
          ) : null}
          {listTotal <= 0 ? (
            <p className="mt-1.5 text-[10px] font-bold text-green">
              Free entry · no payment needed
            </p>
          ) : null}
        </section>

        <section className="mt-3 rounded-2xl border border-line bg-bg-2 px-3.5 py-3">
          <p className="text-[10px] font-extrabold tracking-[0.18em] text-muted uppercase">
            Terms & conditions
          </p>
          <ul className="mt-2 space-y-1.5 text-[11px] font-semibold leading-snug text-muted">
            <li className={ticket.single ? "text-ink" : ""}>
              <span className="font-extrabold text-green">Single:</span> {SINGLE_NOTE}
            </li>
            <li className={ticket.couple ? "text-ink" : ""}>
              <span className="font-extrabold text-pink">Couple:</span> {COUPLE_NOTE}
            </li>
          </ul>
          {ticket.cart ? (
            <p className="mt-2 text-[11px] font-extrabold text-orange">
              {ticket.cart.singleQty > 0 ? `${ticket.cart.singleQty} single. ` : ""}
              {ticket.cart.coupleQty > 0 ? `${ticket.cart.coupleQty} couple. ` : ""}
              {ticket.cart.coupleQty > 0 ? COUPLE_NOTE : SINGLE_NOTE}
            </p>
          ) : ticket.couple ? (
            <p className="mt-2 text-[11px] font-extrabold text-orange">
              You’re buying a couple ticket — {COUPLE_NOTE}
            </p>
          ) : (
            <p className="mt-2 text-[11px] font-extrabold text-green">
              You’re buying a single ticket — {SINGLE_NOTE}
            </p>
          )}
        </section>

        {!ticket.cart ? (
          <div className="mt-4">
            <p className="text-[10px] font-extrabold tracking-[0.2em] text-muted uppercase">
              Quantity
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQty(n)}
                  className={`h-8 min-w-8 rounded-full px-2.5 text-xs font-extrabold transition ${
                    qty === n
                      ? "bg-blue text-white"
                      : "border border-line bg-bg-2 text-muted hover:text-ink"
                  }`}
                >
                  {n}
                </button>
              ))}
              <div className="flex items-center rounded-full border border-line bg-bg-2">
                <button
                  type="button"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center text-base font-bold disabled:opacity-30"
                >
                  −
                </button>
                <span className="min-w-5 text-center text-xs font-extrabold">{qty}</span>
                <button
                  type="button"
                  disabled={qty >= 10}
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  className="flex h-8 w-8 items-center justify-center text-base font-bold disabled:opacity-30"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-xs font-semibold text-muted">
            {cartTicketCount(ticket.cart)} ticket
            {cartTicketCount(ticket.cart) === 1 ? "" : "s"} in this order
          </p>
        )}

        <label className="mt-3 block">
          <span className="text-[10px] font-bold tracking-wide text-pink uppercase">
            Your name
          </span>
          <input
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Name on ticket"
            autoComplete="name"
            className="mt-1.5 w-full rounded-xl border border-line bg-bg-2 px-3 py-2.5 text-sm text-ink outline-none focus:border-pink"
          />
        </label>

        <label className="mt-3 block">
          <span className="text-[10px] font-bold tracking-wide text-green uppercase">
            WhatsApp number
          </span>
          <input
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile"
            className="mt-1.5 w-full rounded-xl border border-line bg-bg-2 px-3 py-2.5 text-sm text-ink outline-none focus:border-pink"
          />
        </label>

        <div className="mt-4 space-y-2">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button
                type="button"
                className="w-full rounded-full border border-blue px-5 py-2.5 text-sm font-extrabold text-blue"
              >
                Login to buy
              </button>
            </SignInButton>
          </Show>

          <button
            type="button"
            onClick={onPayOnline}
            disabled={loading || !isSignedIn}
            className="w-full rounded-full bg-green px-5 py-3 text-sm font-extrabold text-black transition hover:bg-orange disabled:opacity-40"
          >
            {loading
              ? listTotal <= 0
                ? "Booking…"
                : "Opening pay…"
              : listTotal <= 0
                ? "Get free tickets"
                : `Pay ₹${total} online`}
          </button>

          {listTotal > 0 ? (
            <button
              type="button"
              onClick={onPayAtVenue}
              disabled={loading || !isSignedIn}
              className="w-full rounded-full border border-line px-5 py-2.5 text-sm font-extrabold text-muted transition hover:text-ink disabled:opacity-40"
            >
              Or book · pay at venue
            </button>
          ) : null}

          {error ? <p className="text-sm font-semibold text-red">{error}</p> : null}

          <Link href="/tickets" className="block text-center text-sm font-bold text-muted hover:text-ink">
            ← Back to tickets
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
