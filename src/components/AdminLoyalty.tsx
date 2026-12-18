"use client";

import QRCode from "qrcode";
import { useCallback, useEffect, useRef, useState } from "react";
import { LOYALTY_PATH, LOYALTY_REWARD_LABEL, type LoyaltyKind } from "@/lib/loyalty-program";

type Request = {
  id: string;
  kind: LoyaltyKind;
  guestName: string | null;
  contact: string | null;
  createdAt: string;
  stamps: number;
  goal: number;
  lifetimeVisits: number;
};

const POLL_MS = 4000;

function timeAgo(iso: string) {
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  return `${Math.round(m / 60)} h ago`;
}

export function AdminLoyalty() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const seen = useRef<Set<string> | null>(null);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/admin/loyalty", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Could not load check-ins");
      return;
    }
    const next: Request[] = data.requests || [];
    if (seen.current && next.some((r) => !seen.current!.has(r.id))) chime();
    seen.current = new Set(next.map((r) => r.id));
    setRequests(next);
  }, []);

  useEffect(() => {
    void refresh();
    const t = window.setInterval(() => void refresh(), POLL_MS);
    return () => window.clearInterval(t);
  }, [refresh]);

  async function act(r: Request, action: "approve" | "reject") {
    setBusyId(r.id);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: r.id, action }),
      });
      const data = await res.json();
      if (!res.ok) setMsg(data.error || "Action failed");
      else
        setMsg(
          `${action === "approve" ? "Approved" : "Rejected"} · ${r.guestName || "Guest"}${
            action === "approve" && r.kind === "reward" ? ` · give ${LOYALTY_REWARD_LABEL}` : ""
          }`,
        );
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function showQr() {
    if (qr) return setQr(null);
    setQr(
      await QRCode.toDataURL(`${window.location.origin}${LOYALTY_PATH}`, {
        width: 640,
        margin: 2,
      }),
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl tracking-tight text-ink">Loyalty check-ins</h2>
          <p className="mt-1 text-sm font-semibold text-muted">
            Approve guests who are here. Updates live.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void showQr()}
          className="shrink-0 rounded-full border border-line px-3 py-1.5 text-[11px] font-extrabold text-ink"
        >
          {qr ? "Hide QR" : "Guest QR"}
        </button>
      </div>

      {qr ? (
        <div className="rounded-2xl border border-line bg-white p-4 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="Loyalty QR" className="mx-auto w-full max-w-[18rem]" />
          <p className="mt-2 text-xs font-bold text-black/70">Scan to check in · Tribeca Rewards</p>
          <a
            href={qr}
            download="tribeca-loyalty-qr.png"
            className="mt-2 inline-block text-xs font-extrabold text-black underline"
          >
            Download
          </a>
        </div>
      ) : null}

      {msg ? <p className="text-center text-sm font-bold text-pink">{msg}</p> : null}

      {requests.length === 0 ? (
        <p className="rounded-2xl border border-line bg-bg-2 px-4 py-8 text-center text-sm font-semibold text-muted">
          No one waiting. New check-ins appear here automatically.
        </p>
      ) : (
        requests.map((r) => {
          const reward = r.kind === "reward";
          return (
            <article
              key={r.id}
              className={`rounded-[1.25rem] border p-4 ${
                reward ? "border-cinema-yellow/50 bg-cinema-yellow/10" : "border-line bg-bg-2"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-lg font-extrabold text-ink">
                    {r.guestName || "Guest"}
                  </p>
                  {r.contact ? (
                    <p className="truncate font-mono text-xs text-cinema-yellow">{r.contact}</p>
                  ) : null}
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase ${
                    reward ? "bg-cinema-yellow text-black" : "bg-green/20 text-green"
                  }`}
                >
                  {reward ? `Claim ${LOYALTY_REWARD_LABEL}` : "Check-in"}
                </span>
              </div>
              <p className="mt-2 text-xs font-semibold text-muted">
                {reward
                  ? `Reward unlocked · give ${LOYALTY_REWARD_LABEL} on the bill`
                  : `Card ${r.stamps}/${r.goal} → ${r.stamps + 1}/${r.goal}`}
                {" · "}
                {r.lifetimeVisits} total visits · {timeAgo(r.createdAt)}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => void act(r, "reject")}
                  className="rounded-full border border-red/40 px-4 py-2.5 text-sm font-extrabold text-red disabled:opacity-40"
                >
                  Reject
                </button>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => void act(r, "approve")}
                  className={`rounded-full px-4 py-2.5 text-sm font-extrabold text-black disabled:opacity-40 ${
                    reward ? "bg-cinema-yellow" : "bg-green"
                  }`}
                >
                  Approve
                </button>
              </div>
            </article>
          );
        })
      )}
    </div>
  );
}

function chime() {
  try {
    const ctx = new AudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.15, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.4);
  } catch {
    /* audio blocked until first interaction */
  }
}
