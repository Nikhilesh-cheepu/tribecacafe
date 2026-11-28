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

  async function checkIn() {
    if (!code.trim()) return;
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Check-in failed");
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
        <h1 className="font-display mt-2 text-3xl tracking-tight text-ink">Scan entry QR</h1>
        <p className="mt-2 text-sm font-semibold text-muted">
          Camera scanner first. Manual code if camera fails.
        </p>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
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
              {info.checkedIn ? "Already checked in" : "Valid · ready to enter"}
            </p>
            {!info.checkedIn ? (
              <button
                type="button"
                onClick={() => void checkIn()}
                disabled={loading}
                className="mt-4 w-full rounded-full bg-green px-4 py-3 text-sm font-extrabold text-black disabled:opacity-40"
              >
                Check in guest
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
