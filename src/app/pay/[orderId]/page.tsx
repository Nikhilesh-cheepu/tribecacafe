"use client";

import { load } from "@cashfreepayments/cashfree-js";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Nav } from "@/components/Nav";

function PayInner() {
  const params = useParams();
  const router = useRouter();
  const orderId = String(params.orderId || "");
  const [loading, setLoading] = useState(false);
  const [booting, setBooting] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<{
    amount: number;
    eventLabel: string;
    paid: boolean;
  } | null>(null);

  useEffect(() => {
    if (!orderId) {
      setBooting(false);
      setError("Missing booking");
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(
          `/api/payments/venue-pay?orderId=${encodeURIComponent(orderId)}`,
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Booking not found");
        if (!cancelled) {
          setMeta({
            amount: data.amount,
            eventLabel: data.eventLabel,
            paid: Boolean(data.paid),
          });
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not load booking");
        }
      } finally {
        if (!cancelled) setBooting(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  async function onPay() {
    if (!orderId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/venue-pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      if (res.status === 409 && data.alreadyPaid) {
        setMeta((m) => (m ? { ...m, paid: true } : m));
        setError("Already paid — open My tickets for your QR.");
        return;
      }
      if (!res.ok) throw new Error(data.error || "Could not start payment");

      setMeta({
        amount: data.amount,
        eventLabel: data.eventLabel,
        paid: false,
      });

      const cashfree = await load({
        mode: data.env === "production" ? "production" : "sandbox",
      });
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
        const verifiedRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: data.orderId }),
        });
        const verified = await verifiedRes.json();
        if (verifiedRes.ok && verified.paid) {
          router.push(
            `/checkout/success?order_id=${encodeURIComponent(data.cashfreeOrderId)}`,
          );
          return;
        }
        setError(
          `Payment status: ${verified.status || "pending"}. If money was deducted, wait a moment then check My tickets.`,
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <div className="mx-auto max-w-md px-4 pt-28 pb-16">
        <p className="text-[11px] font-extrabold tracking-[0.2em] text-muted uppercase">
          Pay online
        </p>
        <h1 className="font-display mt-2 text-3xl text-ink">
          {meta?.paid ? "Already paid" : "Complete payment"}
        </h1>
        {meta ? (
          <p className="mt-2 text-sm font-semibold text-muted">
            {meta.eventLabel}
            {meta.amount ? ` · ₹${meta.amount}` : ""}
          </p>
        ) : (
          <p className="mt-2 text-sm font-semibold text-muted">
            Pay for your Tribeca Cafe venue booking.
          </p>
        )}

        {booting ? (
          <p className="mt-8 text-sm font-semibold text-muted">Loading…</p>
        ) : (
          <div className="mt-8 space-y-3">
            {!meta?.paid && !error?.includes("not found") ? (
              <button
                type="button"
                disabled={loading || !orderId || !meta}
                onClick={() => void onPay()}
                className="w-full rounded-full bg-green px-5 py-3.5 text-sm font-extrabold text-black disabled:opacity-40"
              >
                {loading
                  ? "Opening payment…"
                  : meta?.amount
                    ? `Pay ₹${meta.amount}`
                    : "Pay now"}
              </button>
            ) : null}
            <Link
              href="/tickets?tab=mine"
              className="flex w-full items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-extrabold text-ink"
            >
              My tickets
            </Link>
          </div>
        )}

        {error ? <p className="mt-4 text-sm font-bold text-pink">{error}</p> : null}
      </div>
    </main>
  );
}

export default function PayPage() {
  return (
    <Suspense fallback={<div className="p-10 text-muted">Loading…</div>}>
      <PayInner />
    </Suspense>
  );
}
