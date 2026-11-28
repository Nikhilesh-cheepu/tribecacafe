"use client";

import { useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { QrScanner } from "@/components/QrScanner";
import { isAdminUser, parseTicketCodeFromScan } from "@/lib/admin";
import { brand } from "@/lib/brand";

type TicketInfo = {
  code: string;
  eventLabel: string;
  whatsapp?: string | null;
  checkedIn?: boolean;
  paymentStatus?: string;
  amountDue?: number;
  needsVenuePayment?: boolean;
};

type PendingOrder = {
  id: string;
  eventLabel: string;
  amount: number;
  whatsapp?: string | null;
  utr?: string | null;
  paymentProofUrl?: string | null;
  paymentNote?: string | null;
  createdAt: string;
};

function AdminInner() {
  const { user, isLoaded } = useUser();
  const params = useSearchParams();
  const admin = isAdminUser(user);
  const [code, setCode] = useState(params.get("code") || "");
  const [info, setInfo] = useState<TicketInfo | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [pending, setPending] = useState<PendingOrder[]>([]);
  const [pendingMsg, setPendingMsg] = useState<string | null>(null);

  const loadPending = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/orders");
      const data = await res.json();
      if (res.ok) setPending(data.orders || []);
    } catch {
      // ignore
    }
  }, []);

  const lookup = useCallback(async (raw: string) => {
    const next = parseTicketCodeFromScan(raw);
    if (!next) return;
    setCode(next);
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/checkin?code=${encodeURIComponent(next)}`);
      const data = await res.json();
      if (!res.ok) {
        setInfo(null);
        setMsg(data.error || "Not found");
        return;
      }
      setInfo(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const q = params.get("code");
    if (q) void lookup(q);
  }, [params, lookup]);

  useEffect(() => {
    if (admin) void loadPending();
  }, [admin, loadPending]);

  async function checkIn(collectPayment = false) {
    if (!code.trim()) return;
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), collectPayment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Check-in failed");
        return;
      }
      setMsg(
        collectPayment
          ? `Collected ₹${data.collected ?? ""} · checked in · ${data.eventLabel}`
          : `Checked in · ${data.eventLabel}`,
      );
      setInfo((prev) =>
        prev
          ? { ...prev, checkedIn: true, needsVenuePayment: false, paymentStatus: "paid" }
          : prev,
      );
    } finally {
      setLoading(false);
    }
  }

  async function reviewOrder(orderId: string, action: "approve" | "reject") {
    setPendingMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPendingMsg(data.error || "Failed");
        return;
      }
      setPendingMsg(
        action === "approve"
          ? `Approved · ticket ${data.codes?.[0] || "issued"}`
          : "Marked as needs help",
      );
      await loadPending();
    } finally {
      setLoading(false);
    }
  }

  if (!isLoaded) {
    return (
      <main className="min-h-[100svh] bg-bg">
        <Nav />
        <p className="px-4 pt-28 text-muted">Loading…</p>
      </main>
    );
  }

  if (!admin) {
    return (
      <main className="min-h-[100svh] bg-bg">
        <Nav />
        <div className="mx-auto max-w-md px-4 pt-28 text-center">
          <Image src={brand.logoWhite} alt="" width={64} height={96} className="mx-auto h-14 w-auto" />
          <h1 className="font-display mt-6 text-3xl text-ink">Admin only</h1>
          <p className="mt-3 text-sm font-semibold text-muted">
            Your account is not an entry admin. Guests use My tickets.
          </p>
          <Link
            href="/my-tickets"
            className="mt-8 inline-flex rounded-full bg-pink px-6 py-3 text-sm font-extrabold text-white"
          >
            Go to My tickets
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <div className="mx-auto max-w-md px-4 pt-24 pb-16">
        <Image src={brand.logoWhite} alt="" width={64} height={96} className="h-14 w-auto" />
        <p className="mt-6 text-[11px] font-bold tracking-[0.22em] text-blue uppercase">
          Admin panel
        </p>
        <h1 className="font-display mt-2 text-3xl tracking-tight text-ink">Scan & approve</h1>
        <p className="mt-2 text-sm font-semibold text-muted">
          Approve UPI payments, then scan entry QRs at the door.
        </p>

        <section className="mt-8">
          <h2 className="font-display text-xl text-ink">Pending UPI payments</h2>
          {pending.length === 0 ? (
            <p className="mt-3 text-sm font-semibold text-muted">No payments waiting.</p>
          ) : (
            <div className="mt-4 space-y-4">
              {pending.map((o) => (
                <article key={o.id} className="rounded-[1.25rem] border border-line bg-bg-2 p-4">
                  <p className="font-display text-xl text-ink">{o.eventLabel}</p>
                  <p className="mt-1 text-sm font-bold text-muted">₹{o.amount}</p>
                  <p className="mt-2 font-mono text-xs text-ink">UTR · {o.utr || "—"}</p>
                  {o.whatsapp ? (
                    <p className="mt-1 text-sm text-muted">WA · {o.whatsapp}</p>
                  ) : null}
                  {o.paymentProofUrl ? (
                    <a
                      href={o.paymentProofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-sm font-bold text-pink"
                    >
                      Open screenshot →
                    </a>
                  ) : null}
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void reviewOrder(o.id, "approve")}
                      className="flex-1 rounded-full bg-green px-3 py-2.5 text-xs font-extrabold text-black disabled:opacity-40"
                    >
                      Approve & issue QR
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void reviewOrder(o.id, "reject")}
                      className="rounded-full border border-line px-3 py-2.5 text-xs font-bold text-muted disabled:opacity-40"
                    >
                      Reject
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
          {pendingMsg ? <p className="mt-3 text-sm font-bold text-pink">{pendingMsg}</p> : null}
        </section>

        <h2 className="font-display mt-10 text-xl text-ink">Door scan</h2>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
          <QrScanner onScan={(c) => void lookup(c)} />
        </motion.div>

        <button
          type="button"
          onClick={() => setManualOpen((v) => !v)}
          className="mt-4 w-full text-left text-sm font-bold text-orange"
        >
          {manualOpen ? "Hide manual code" : "Scanner not working? Enter code"}
        </button>

        {manualOpen ? (
          <div className="mt-3 space-y-3">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="TC-XXXX…"
              className="w-full rounded-2xl border border-line bg-bg-2 px-4 py-3.5 font-mono text-sm tracking-wide text-ink outline-none focus:border-orange"
            />
            <button
              type="button"
              onClick={() => void lookup(code)}
              disabled={loading || !code.trim()}
              className="w-full rounded-full border border-line px-4 py-3 text-sm font-bold text-ink disabled:opacity-40"
            >
              Verify code
            </button>
          </div>
        ) : null}

        {info ? (
          <div className="mt-6 rounded-[1.25rem] border border-line bg-bg-2 p-4">
            <p className="font-display text-2xl text-ink">{info.eventLabel}</p>
            <p className="mt-1 font-mono text-sm text-muted">{info.code}</p>
            {info.whatsapp ? <p className="mt-2 text-sm text-muted">WA · {info.whatsapp}</p> : null}
            <p className={`mt-3 text-sm font-bold ${info.checkedIn ? "text-orange" : "text-green"}`}>
              {info.checkedIn
                ? "Already checked in"
                : info.needsVenuePayment
                  ? `Pay at venue · ₹${info.amountDue ?? "—"} due`
                  : "Paid · ready to enter"}
            </p>
            {!info.checkedIn ? (
              <button
                type="button"
                onClick={() => void checkIn(Boolean(info.needsVenuePayment))}
                disabled={loading}
                className="mt-4 w-full rounded-full bg-green px-4 py-3 text-sm font-extrabold text-black disabled:opacity-40"
              >
                {info.needsVenuePayment
                  ? `Collect ₹${info.amountDue ?? ""} & check in`
                  : "Check in guest"}
              </button>
            ) : null}
          </div>
        ) : null}

        {msg ? <p className="mt-4 text-sm font-bold text-pink">{msg}</p> : null}
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="p-10 text-muted">Loading…</div>}>
      <AdminInner />
    </Suspense>
  );
}
