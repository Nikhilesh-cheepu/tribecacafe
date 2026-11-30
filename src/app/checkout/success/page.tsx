"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Nav } from "@/components/Nav";

function SuccessBody() {
  const router = useRouter();
  const params = useSearchParams();
  const orderId = params.get("order_id") || params.get("orderId") || "";
  const [status, setStatus] = useState<"checking" | "paid" | "pending" | "error">("checking");
  const [message, setMessage] = useState("Confirming payment…");

  useEffect(() => {
    if (!orderId) {
      setStatus("error");
      setMessage("Missing order id.");
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setStatus("error");
          setMessage(data.error || "Could not verify payment");
          return;
        }
        if (data.paid) {
          setStatus("paid");
          setMessage(
            data.eventLabel === "Meal donation"
              ? "Donation received. Opening My tickets…"
              : "Payment received. Opening your QR…",
          );
          if (data.eventLabel !== "Meal donation") {
            window.setTimeout(() => {
              router.replace("/tickets?tab=mine&booked=1");
            }, 900);
          }
          return;
        }
        setStatus("pending");
        setMessage(`Payment status: ${data.status || "pending"}. Check My tickets in a moment.`);
      } catch {
        if (!cancelled) {
          setStatus("error");
          setMessage("Could not verify payment");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  return (
    <div className="mx-auto max-w-md px-4 pt-28 pb-16 text-center">
      <p
        className={`text-[11px] font-bold tracking-[0.22em] uppercase ${
          status === "paid" ? "text-green" : status === "error" ? "text-red" : "text-orange"
        }`}
      >
        {status === "paid" ? "Confirmed" : status === "checking" ? "Checking" : "Payment"}
      </p>
      <h1 className="font-display mt-3 text-4xl font-extrabold tracking-tight text-ink">
        {status === "paid" ? (
          <>
            See you at
            <br />
            <span className="kinetic-gradient-text">Tribeca</span>
          </>
        ) : (
          "Almost there"
        )}
      </h1>
      <p className="mt-4 text-sm font-semibold text-muted">{message}</p>
      {orderId ? (
        <p className="mt-2 font-mono text-[11px] text-muted/80">{orderId}</p>
      ) : null}

      <button
        type="button"
        onClick={() => router.push("/tickets?tab=mine")}
        className="mt-10 inline-flex rounded-full bg-green px-7 py-3.5 text-sm font-extrabold text-black hover:bg-orange"
      >
        My tickets
      </button>
      <Link
        href="/"
        className="mt-4 block text-sm font-bold text-muted transition hover:text-ink"
      >
        ← Back home
      </Link>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <Suspense fallback={<div className="p-10 text-center text-muted">Loading…</div>}>
        <SuccessBody />
      </Suspense>
    </main>
  );
}
