"use client";

import { load } from "@cashfreepayments/cashfree-js";
import { Show, SignInButton, useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Nav } from "@/components/Nav";

const PRESETS = [99, 199, 499, 999] as const;

export default function DonatePage() {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const [amount, setAmount] = useState<string>("199");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cashfreeRef = useRef<Awaited<ReturnType<typeof load>> | null>(null);

  async function ensureCashfree(mode: "sandbox" | "production") {
    if (!cashfreeRef.current) {
      cashfreeRef.current = await load({ mode });
    }
    return cashfreeRef.current;
  }

  async function onDonate() {
    const rupees = Number(amount);
    const digits = phone.replace(/\D/g, "");
    if (!Number.isFinite(rupees) || rupees < 1) {
      setError("Enter how much you want to give");
      return;
    }
    if (digits.length < 10) {
      setError("Enter WhatsApp number");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: rupees,
          whatsapp: digits.slice(-10),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start donation");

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
        const verify = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: data.orderId }),
        });
        const verified = await verify.json();
        if (verify.ok && verified.paid) {
          router.push(
            `/checkout/success?order_id=${encodeURIComponent(data.cashfreeOrderId)}`,
          );
          return;
        }
        setError(
          `Status: ${verified.status || "pending"}. Check My tickets → donations shortly.`,
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const preview = Number(amount);
  const totalLabel = Number.isFinite(preview) && preview >= 1 ? `₹${preview}` : "₹…";

  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <div className="mx-auto flex min-h-[100svh] max-w-md flex-col justify-center px-4 pt-24 pb-10">
        <p className="text-[10px] font-bold tracking-[0.22em] text-green uppercase">
          Donate
        </p>
        <h1 className="font-display mt-1 text-3xl tracking-tight text-ink">
          Feed someone hungry
        </h1>
        <p className="mt-2 text-sm font-semibold text-muted">
          Choose any amount. Pays online. Shows up in your history under My tickets.
        </p>

        <p className="mt-6 text-[10px] font-extrabold tracking-[0.2em] text-muted uppercase">
          Amount
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRESETS.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setAmount(String(n))}
              className={`rounded-full px-3.5 py-2 text-xs font-extrabold transition ${
                amount === String(n)
                  ? "bg-green text-black"
                  : "border border-line bg-bg-2 text-muted hover:text-ink"
              }`}
            >
              ₹{n}
            </button>
          ))}
        </div>

        <label className="mt-3 block">
          <span className="text-[10px] font-bold tracking-wide text-green uppercase">
            Your amount (₹)
          </span>
          <input
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
            placeholder="Any amount"
            className="mt-1.5 w-full rounded-xl border border-line bg-bg-2 px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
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

        <div className="mt-5 space-y-2">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button
                type="button"
                className="w-full rounded-full border border-blue px-5 py-2.5 text-sm font-extrabold text-blue"
              >
                Login to donate
              </button>
            </SignInButton>
          </Show>

          <button
            type="button"
            onClick={onDonate}
            disabled={loading || !isSignedIn}
            className="w-full rounded-full bg-green px-5 py-3 text-sm font-extrabold text-black transition hover:bg-orange disabled:opacity-40"
          >
            {loading ? "Opening pay…" : `Donate ${totalLabel}`}
          </button>

          {error ? <p className="text-sm font-semibold text-red">{error}</p> : null}

          <Link
            href="/tickets?tab=mine"
            className="block text-center text-sm font-bold text-muted hover:text-ink"
          >
            See donation history →
          </Link>
          <Link href="/" className="block text-center text-sm font-bold text-muted hover:text-ink">
            ← Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
