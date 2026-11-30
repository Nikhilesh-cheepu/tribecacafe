"use client";

import { useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { AdminApprovals } from "@/components/AdminApprovals";
import { AdminContent } from "@/components/AdminContent";
import { AdminTickets } from "@/components/AdminTickets";
import { Nav } from "@/components/Nav";
import { QrScanner } from "@/components/QrScanner";
import { getAppRole, isAdminUser, isStaffUser, parseTicketCodeFromScan } from "@/lib/admin";
import { brand } from "@/lib/brand";

type TicketInfo = {
  code: string;
  eventLabel: string;
  whatsapp?: string | null;
  checkedIn?: boolean;
  paymentStatus?: string;
  amountDue?: number;
  paymentPending?: boolean;
};

type AdminTab = "door" | "approvals" | "events" | "content";

function AdminInner() {
  const { user, isLoaded } = useUser();
  const params = useSearchParams();
  const role = getAppRole(user);
  const staff = isStaffUser(user);
  const admin = isAdminUser(user);
  const [tab, setTab] = useState<AdminTab>("door");
  const [code, setCode] = useState(params.get("code") || "");
  const [info, setInfo] = useState<TicketInfo | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);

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
      if (data.paymentPending && !data.checkedIn) {
        setMsg(`Payment pending · ₹${data.amountDue ?? "—"} — collect at door`);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const q = params.get("code");
    if (q) void lookup(q);
  }, [params, lookup]);

  useEffect(() => {
    if (!admin && (tab === "events" || tab === "content")) {
      setTab("door");
    }
  }, [admin, tab]);

  async function markPaid() {
    if (!code.trim()) return;
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), action: "mark_paid" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Could not mark paid");
        return;
      }
      setMsg(`Payment done · ₹${data.amount ?? ""}`);
      setInfo((prev) =>
        prev
          ? { ...prev, paymentPending: false, paymentStatus: "paid" }
          : prev,
      );
    } finally {
      setLoading(false);
    }
  }

  async function checkIn() {
    if (!code.trim()) return;
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), action: "checkin" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Check-in failed");
        if (data.paymentPending) {
          setInfo((prev) =>
            prev
              ? {
                  ...prev,
                  paymentPending: true,
                  amountDue: data.amountDue ?? prev.amountDue,
                }
              : prev,
          );
        }
        return;
      }
      setMsg(`Checked in · ${data.eventLabel}`);
      setInfo((prev) => (prev ? { ...prev, checkedIn: true } : prev));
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

  if (!staff) {
    return (
      <main className="min-h-[100svh] bg-bg">
        <Nav />
        <div className="mx-auto max-w-md px-4 pt-28 text-center">
          <Image src={brand.logoWhite} alt="" width={64} height={96} className="mx-auto h-14 w-auto" />
          <h1 className="font-display mt-6 text-3xl text-ink">Staff only</h1>
          <p className="mt-3 text-sm font-semibold text-muted">
            Guests use My tickets.
          </p>
          <Link
            href="/tickets"
            className="mt-8 inline-flex rounded-full bg-pink px-6 py-3 text-sm font-extrabold text-white"
          >
            Go to Tickets
          </Link>
        </div>
      </main>
    );
  }

  const pending = Boolean(info?.paymentPending && !info.checkedIn);
  const ready = Boolean(info && !info.checkedIn && !info.paymentPending);
  const tabs = (
    [
      { id: "door" as const, label: "Door" },
      { id: "approvals" as const, label: "Approvals" },
      ...(admin
        ? [
            { id: "events" as const, label: "Events" },
            { id: "content" as const, label: "Content" },
          ]
        : []),
    ] as const
  );

  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <div className="mx-auto max-w-md px-4 pt-24 pb-16">
        <Image src={brand.logoWhite} alt="" width={64} height={96} className="h-14 w-auto" />
        <p className="mt-6 text-[11px] font-bold tracking-[0.22em] text-blue uppercase">
          {role === "staff" ? "Staff" : "Admin"}
        </p>
        <h1 className="font-display mt-2 text-3xl tracking-tight text-ink">
          {tab === "door"
            ? "Scan tickets"
            : tab === "approvals"
              ? "Approvals"
              : tab === "events"
                ? "Events"
                : "Content"}
        </h1>
        <p className="mt-2 text-sm font-semibold text-muted">
          {role === "staff"
            ? "Scan, check payment status, approve tickets, check in guests."
            : "Full cafe control — door, approvals, events, and content."}
        </p>
        <Link
          href="/"
          className="mt-3 inline-block text-sm font-bold text-muted transition hover:text-ink"
        >
          ← Back home
        </Link>

        <div className="mt-6 flex flex-wrap rounded-full border border-line bg-bg-2 p-0.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-w-0 flex-1 rounded-full px-3 py-2 text-xs font-extrabold transition ${
                tab === t.id ? "bg-blue text-white" : "text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "approvals" ? <AdminApprovals /> : null}
        {tab === "events" && admin ? <AdminTickets /> : null}
        {tab === "content" && admin ? <AdminContent /> : null}

        {tab === "door" ? (
          <>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8"
            >
              <QrScanner onScan={(c) => void lookup(c)} />
            </motion.div>

            <button
              type="button"
              onClick={() => setManualOpen((v) => !v)}
              className="mt-4 w-full text-left text-sm font-bold text-orange"
            >
              {manualOpen ? "Hide manual code" : "Enter code manually"}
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
                  Look up
                </button>
              </div>
            ) : null}

            {info ? (
              <div className="mt-6 rounded-[1.25rem] border border-line bg-bg-2 p-4">
                <p className="font-display text-2xl text-ink">{info.eventLabel}</p>
                <p className="mt-1 font-mono text-sm text-muted">{info.code}</p>
                {info.whatsapp ? (
                  <p className="mt-2 text-sm text-muted">WA · {info.whatsapp}</p>
                ) : null}
                <p
                  className={`mt-3 text-sm font-bold ${
                    info.checkedIn ? "text-orange" : pending ? "text-blue" : "text-green"
                  }`}
                >
                  {info.checkedIn
                    ? "Already checked in"
                    : pending
                      ? `Payment pending · ₹${info.amountDue ?? "—"}`
                      : `Paid · ₹${info.amountDue ?? "—"} · ready`}
                </p>
                {info.paymentStatus ? (
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted">
                    Status · {info.paymentStatus}
                  </p>
                ) : null}

                {!info.checkedIn ? (
                  <div className="mt-4 space-y-2">
                    {pending ? (
                      <button
                        type="button"
                        onClick={() => void markPaid()}
                        disabled={loading}
                        className="w-full rounded-full bg-blue px-4 py-3 text-sm font-extrabold text-white disabled:opacity-40"
                      >
                        Mark payment done
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => void checkIn()}
                      disabled={loading || pending}
                      className="w-full rounded-full bg-green px-4 py-3 text-sm font-extrabold text-black disabled:opacity-40"
                    >
                      {ready ? "Check in guest" : "Check in (after payment)"}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            {msg ? <p className="mt-4 text-sm font-bold text-pink">{msg}</p> : null}
          </>
        ) : null}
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
