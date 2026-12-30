"use client";

import { useUser } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { AdminApprovals } from "@/components/AdminApprovals";
import { AdminContent } from "@/components/AdminContent";
import { AdminLoyalty } from "@/components/AdminLoyalty";
import { AdminSales } from "@/components/AdminSales";
import { AdminTickets } from "@/components/AdminTickets";
import { AdminVenueHolds } from "@/components/AdminVenueHolds";
import { Nav } from "@/components/Nav";
import { QrScanner } from "@/components/QrScanner";
import { isAdminUser, isStaffUser, parseTicketCodeFromScan } from "@/lib/admin";
import { brand } from "@/lib/brand";

type TicketInfo = {
  code: string;
  eventLabel: string;
  holderName?: string | null;
  whatsapp?: string | null;
  phone?: string | null;
  checkedIn?: boolean;
  paymentStatus?: string;
  amountDue?: number;
  paymentPending?: boolean;
  rejected?: boolean;
  rejectReason?: string | null;
};

type AdminTab = "door" | "loyalty" | "approvals" | "venue" | "sales" | "events" | "content";
type DoorStage = "scan" | "review";

function AdminInner() {
  const { user, isLoaded } = useUser();
  const params = useSearchParams();
  const staff = isStaffUser(user);
  const admin = isAdminUser(user);
  const [tab, setTab] = useState<AdminTab>(
    params.get("tab") === "loyalty" ? "loyalty" : "sales",
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [code, setCode] = useState(params.get("code") || "");
  const [info, setInfo] = useState<TicketInfo | null>(null);
  const [stage, setStage] = useState<DoorStage>("scan");
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectPin, setRejectPin] = useState("");
  const [scanReset, setScanReset] = useState(0);
  /** Camera stays off until staff taps Start — avoids permission spam on admin open. */
  const [cameraOn, setCameraOn] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  function resetDoor(nextMsg?: string) {
    setInfo(null);
    setStage("scan");
    setRejectOpen(false);
    setRejectReason("");
    setRejectPin("");
    setCode("");
    setScanReset((n) => n + 1);
    setMsg(nextMsg ?? null);
  }

  function goTab(next: AdminTab) {
    setTab(next);
    setMenuOpen(false);
    if (next !== "door") {
      setCameraOn(false);
      resetDoor();
    }
  }

  const lookup = useCallback(async (raw: string) => {
    const next = parseTicketCodeFromScan(raw);
    if (!next) return;
    setCode(next);
    setLoading(true);
    setMsg(null);
    setRejectOpen(false);
    setRejectReason("");
    setRejectPin("");
    try {
      const res = await fetch(`/api/admin/checkin?code=${encodeURIComponent(next)}`);
      const data = await res.json();
      if (!res.ok) {
        setInfo(null);
        setStage("scan");
        setMsg(data.error || "Not found");
        return;
      }
      setInfo(data);
      setStage("review");
      if (data.checkedIn && data.rejected) {
        setMsg(`Already rejected${data.rejectReason ? ` · ${data.rejectReason}` : ""}`);
      } else if (data.checkedIn) {
        setMsg("Already checked in");
      } else if (data.paymentPending) {
        setMsg(`Payment pending · ₹${data.amountDue ?? "—"}`);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const q = params.get("code");
    if (!q) return;
    setTab("door");
    setCameraOn(false);
    void lookup(q);
  }, [params, lookup]);

  useEffect(() => {
    if (!admin && (tab === "events" || tab === "content")) {
      setTab("sales");
      setCameraOn(false);
    }
  }, [admin, tab]);

  useEffect(() => {
    if (!menuOpen) return;
    function onDoc(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [menuOpen]);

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
        prev ? { ...prev, paymentPending: false, paymentStatus: "paid" } : prev,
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
      resetDoor(`Checked in · ${data.eventLabel}${data.whatsapp ? ` · ${data.whatsapp}` : ""}`);
    } finally {
      setLoading(false);
    }
  }

  async function rejectTicket() {
    if (!code.trim()) return;
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim(),
          action: "reject",
          reason: rejectReason.trim(),
          pin: rejectPin.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Reject failed");
        return;
      }
      resetDoor(`Rejected · ${data.eventLabel}${data.reason ? ` · ${data.reason}` : ""}`);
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
          <p className="mt-3 text-sm font-semibold text-muted">Guests use My tickets.</p>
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

  const pending = Boolean(info?.paymentPending && !info?.checkedIn && !info?.rejected);
  const ready = Boolean(info && !info.checkedIn && !info.paymentPending && !info.rejected);
  const customerNo = info?.whatsapp || info?.phone || null;
  const reviewing = tab === "door" && stage === "review" && Boolean(info);

  const menuItems = (
    [
      { id: "door" as const, label: "Scan tickets" },
      { id: "loyalty" as const, label: "Loyalty" },
      { id: "approvals" as const, label: "Approvals" },
      { id: "venue" as const, label: "Venue pay" },
      { id: "sales" as const, label: "Sales" },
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
      <div className="mx-auto max-w-md px-3 pt-[max(5.5rem,calc(env(safe-area-inset-top)+4.75rem))] pb-8">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-sm font-extrabold text-ink">
            {tab === "door"
              ? "Scan"
              : tab === "loyalty"
                ? "Loyalty"
                : tab === "approvals"
                ? "Approvals"
                : tab === "venue"
                  ? "Venue pay"
                  : tab === "sales"
                    ? "Sales"
                    : tab === "events"
                      ? "Events"
                      : "Content"}
          </p>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-label="Admin menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-bg-2 text-ink transition hover:bg-line"
            >
              <MoreIcon />
            </button>
            {menuOpen ? (
              <div className="absolute right-0 z-40 mt-1.5 min-w-[11rem] overflow-hidden rounded-2xl border border-line bg-bg-2 py-1 shadow-[var(--shadow)]">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === "door") {
                        resetDoor();
                        setCameraOn(false);
                      }
                      goTab(item.id);
                    }}
                    className={`block w-full px-3.5 py-2.5 text-left text-sm font-bold transition ${
                      tab === item.id
                        ? "bg-blue/15 text-blue"
                        : "text-ink hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setManualOpen(true);
                    setCameraOn(false);
                    goTab("door");
                  }}
                  className="block w-full border-t border-line px-3.5 py-2.5 text-left text-sm font-bold text-muted hover:bg-white/5 hover:text-ink"
                >
                  Enter code
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {tab === "loyalty" ? <AdminLoyalty /> : null}
        {tab === "approvals" ? <AdminApprovals /> : null}
        {tab === "venue" ? <AdminVenueHolds /> : null}
        {tab === "sales" ? <AdminSales /> : null}
        {tab === "events" && admin ? <AdminTickets /> : null}
        {tab === "content" && admin ? <AdminContent /> : null}

        {tab === "door" ? (
          <>
            {cameraOn && !reviewing ? (
              <div className="space-y-2">
                <QrScanner
                  onScan={(c) => void lookup(c)}
                  active
                  resetKey={scanReset}
                />
                <button
                  type="button"
                  onClick={() => setCameraOn(false)}
                  className="w-full rounded-full border border-line px-4 py-2.5 text-xs font-extrabold text-ink"
                >
                  Stop camera
                </button>
              </div>
            ) : !reviewing ? (
              <div className="rounded-2xl border border-line bg-bg-2 px-4 py-8 text-center">
                <p className="font-display text-2xl text-ink">Door scan</p>
                <p className="mt-2 text-sm font-semibold text-muted">
                  Camera stays off until you start it — use menu for Sales, Venue pay, and more.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setManualOpen(false);
                    setCameraOn(true);
                  }}
                  className="mt-5 w-full rounded-full bg-green px-4 py-3.5 text-sm font-extrabold text-black"
                >
                  Start camera
                </button>
                <button
                  type="button"
                  onClick={() => setManualOpen(true)}
                  className="mt-2 w-full rounded-full border border-line px-4 py-3 text-sm font-extrabold text-ink"
                >
                  Enter code instead
                </button>
              </div>
            ) : null}

            {manualOpen ? (
              <div className="mt-3 flex gap-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="TC-XXXX…"
                  className="min-w-0 flex-1 rounded-full border border-line bg-bg-2 px-4 py-2.5 font-mono text-sm tracking-wide text-ink outline-none focus:border-orange"
                />
                <button
                  type="button"
                  onClick={() => void lookup(code)}
                  disabled={loading || !code.trim()}
                  className="shrink-0 rounded-full bg-blue px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-40"
                >
                  Go
                </button>
              </div>
            ) : null}

            {msg ? (
              <p className="mt-3 text-center text-sm font-bold text-pink">{msg}</p>
            ) : null}

            {reviewing && info ? (
              <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 md:items-center md:p-4">
                <button
                  type="button"
                  aria-label="Close"
                  className="absolute inset-0 cursor-default"
                  onClick={() => resetDoor()}
                />
                <div className="relative z-10 w-full max-w-md rounded-t-[1.5rem] border border-line bg-bg-2 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(0,0,0,0.45)] md:rounded-[1.5rem] md:pb-5">
                  <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 md:hidden" />
                  <p className="font-display text-2xl text-ink">{info.eventLabel}</p>
                  <p className="mt-0.5 font-mono text-xs text-muted">{info.code}</p>

                  <div className="mt-3 space-y-1 rounded-2xl border border-line bg-bg px-3.5 py-3">
                    {info.holderName ? (
                      <p className="text-sm font-bold text-ink">Guest · {info.holderName}</p>
                    ) : null}
                    <p className="text-sm font-bold text-ink">
                      No ·{" "}
                      <span className="font-mono text-cinema-yellow">{customerNo || "—"}</span>
                    </p>
                    <p className="text-xs font-semibold text-muted">
                      {info.amountDue == null ? "—" : info.amountDue <= 0 ? "Free" : `₹${info.amountDue}`}
                    </p>
                  </div>

                  <p
                    className={`mt-2.5 text-sm font-bold ${
                      info.rejected || info.checkedIn
                        ? "text-orange"
                        : pending
                          ? "text-blue"
                          : "text-green"
                    }`}
                  >
                    {info.rejected
                      ? `Rejected${info.rejectReason ? ` · ${info.rejectReason}` : ""}`
                      : info.checkedIn
                        ? "Already checked in"
                        : pending
                          ? `Payment pending · ₹${info.amountDue ?? "—"}`
                          : "Ready"}
                  </p>

                  {!info.checkedIn && !info.rejected ? (
                    <div className="mt-4 space-y-2">
                      {pending ? (
                        <button
                          type="button"
                          onClick={() => void markPaid()}
                          disabled={loading}
                          className="w-full rounded-full bg-blue px-4 py-3 text-sm font-extrabold text-white disabled:opacity-40"
                        >
                          Mark paid
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => void checkIn()}
                        disabled={loading || pending}
                        className="w-full rounded-full bg-green px-4 py-3.5 text-sm font-extrabold text-black disabled:opacity-40"
                      >
                        Check in
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectOpen((v) => !v)}
                        disabled={loading}
                        className="w-full rounded-full border border-red/40 px-4 py-3 text-sm font-extrabold text-red disabled:opacity-40"
                      >
                        Reject
                      </button>

                      {rejectOpen ? (
                        <div className="space-y-2 rounded-2xl border border-red/30 bg-red/5 p-3">
                          <textarea
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            rows={2}
                            placeholder="Reason"
                            className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-red"
                          />
                          <input
                            type="password"
                            inputMode="numeric"
                            value={rejectPin}
                            onChange={(e) => setRejectPin(e.target.value)}
                            placeholder="Password"
                            className="w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono text-sm tracking-[0.3em] text-ink outline-none focus:border-red"
                          />
                          <button
                            type="button"
                            onClick={() => void rejectTicket()}
                            disabled={
                              loading ||
                              rejectReason.trim().length < 2 ||
                              rejectPin.trim().length < 4
                            }
                            className="w-full rounded-full bg-red px-4 py-3 text-sm font-extrabold text-white disabled:opacity-40"
                          >
                            Confirm reject
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => resetDoor()}
                      className="mt-4 w-full rounded-full border border-line px-4 py-3 text-sm font-extrabold text-ink"
                    >
                      Scan next
                    </button>
                  )}
                </div>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </main>
  );
}

function MoreIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <circle cx="12" cy="5" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="12" cy="19" r="1.75" />
    </svg>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="p-10 text-muted">Loading…</div>}>
      <AdminInner />
    </Suspense>
  );
}
