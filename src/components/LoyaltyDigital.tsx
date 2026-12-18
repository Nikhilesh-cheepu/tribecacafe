"use client";

import { useUser } from "@clerk/nextjs";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  LOYALTY_GOAL,
  LOYALTY_REWARD_LABEL,
  type LoyaltyState,
} from "@/lib/loyalty-program";

const POLL_MS = 4000;

export function LoyaltyDigital() {
  const { user } = useUser();
  const [state, setState] = useState<LoyaltyState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const prev = useRef<LoyaltyState | null>(null);

  const apply = useCallback((next: LoyaltyState) => {
    const before = prev.current;
    if (before?.pending && !next.pending) {
      if (next.rewardsClaimed > before.rewardsClaimed) {
        setFlash(`Enjoy your ${LOYALTY_REWARD_LABEL}! Your card starts fresh.`);
      } else if (next.lifetimeVisits > before.lifetimeVisits) {
        setFlash(next.rewardReady ? "Visit approved — reward unlocked!" : "Visit approved!");
      }
    }
    prev.current = next;
    setState(next);
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/loyalty", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) apply(data.state);
      else setError(data.error || "Could not load your card");
    } catch {
      setError("Could not load your card");
    }
  }, [apply]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!state?.pending) return;
    const t = window.setInterval(() => void load(), POLL_MS);
    return () => window.clearInterval(t);
  }, [state?.pending, load]);

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 6000);
    return () => window.clearTimeout(t);
  }, [flash]);

  async function act(action: "checkin" | "claim" | "cancel") {
    setBusy(true);
    setError(null);
    setFlash(null);
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Something went wrong");
      else apply(data.state);
    } finally {
      setBusy(false);
    }
  }

  if (!state) {
    return (
      <p className="py-16 text-center text-sm font-semibold text-muted">
        {error || "Loading your card…"}
      </p>
    );
  }

  const left = Math.max(0, LOYALTY_GOAL - state.stamps);
  const firstName = user?.firstName || user?.fullName || "there";

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[radial-gradient(120%_90%_at_10%_0%,#1d5c3a_0%,#0c1f15_55%,#06120c_100%)] p-6 shadow-[0_24px_60px_-28px_rgba(63,191,114,0.55)]">
        <div className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-cinema-yellow/10 blur-2xl" />
        <p className="text-[10px] font-extrabold tracking-[0.24em] text-green uppercase">
          Tribeca Rewards
        </p>
        <p className="font-cinema mt-1 text-3xl tracking-wide text-white">Hi {firstName}</p>

        <div className="mt-6 flex items-center justify-between gap-3">
          {Array.from({ length: LOYALTY_GOAL }).map((_, i) => {
            const filled = i < state.stamps;
            const isReward = i === LOYALTY_GOAL - 1;
            return (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className={`flex aspect-square w-full max-w-[5.5rem] items-center justify-center rounded-full border-2 transition-all duration-500 ${
                    filled
                      ? isReward
                        ? "scale-105 border-cinema-yellow bg-cinema-yellow text-black shadow-[0_0_28px_rgba(255,215,106,0.55)]"
                        : "border-green bg-green text-black shadow-[0_0_22px_rgba(63,191,114,0.5)]"
                      : isReward
                        ? "border-dashed border-cinema-yellow/60 text-cinema-yellow"
                        : "border-dashed border-white/25 text-white/40"
                  }`}
                >
                  {filled ? (
                    <CheckIcon />
                  ) : isReward ? (
                    <span className="text-center text-[11px] leading-tight font-extrabold">
                      ₹500
                      <br />
                      OFF
                    </span>
                  ) : (
                    <span className="text-lg font-extrabold">{i + 1}</span>
                  )}
                </div>
                <span className="text-[10px] font-bold tracking-wider text-white/50 uppercase">
                  {isReward ? "Reward" : `Visit ${i + 1}`}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-center text-sm font-bold text-white/80">
          {state.rewardReady
            ? `You've unlocked ${LOYALTY_REWARD_LABEL}!`
            : `${state.stamps} of ${LOYALTY_GOAL} visits · ${left} more for ${LOYALTY_REWARD_LABEL}`}
        </p>
      </div>

      {flash ? (
        <p className="rounded-2xl border border-green/40 bg-green/15 px-4 py-3 text-center text-sm font-extrabold text-green">
          {flash}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-2xl border border-red/40 bg-red/10 px-4 py-3 text-center text-sm font-bold text-red">
          {error}
        </p>
      ) : null}
      {!flash && !error && state.lastRejected && !state.pending ? (
        <p className="rounded-2xl border border-orange/40 bg-orange/10 px-4 py-3 text-center text-xs font-bold text-orange">
          Staff couldn&apos;t approve your last request. Please ask at the counter.
        </p>
      ) : null}

      {state.pending ? (
        <div className="rounded-2xl border border-cinema-yellow/40 bg-cinema-yellow/10 px-5 py-6 text-center">
          <span className="mx-auto mb-3 block h-3 w-3 animate-ping rounded-full bg-cinema-yellow" />
          <p className="text-base font-extrabold text-ink">
            {state.pending.kind === "reward"
              ? `Claiming ${LOYALTY_REWARD_LABEL}…`
              : "Checking you in…"}
          </p>
          <p className="mt-1 text-xs font-semibold text-muted">
            {state.pending.kind === "reward"
              ? "Show this screen at billing — staff will approve your discount."
              : "Waiting for staff to approve. This updates automatically."}
          </p>
          <button
            type="button"
            onClick={() => void act("cancel")}
            disabled={busy}
            className="mt-4 text-xs font-bold text-muted underline underline-offset-4 disabled:opacity-40"
          >
            Cancel request
          </button>
        </div>
      ) : state.canClaim ? (
        <button
          type="button"
          onClick={() => void act("claim")}
          disabled={busy}
          className="w-full rounded-full bg-cinema-yellow px-6 py-4 text-base font-extrabold text-black shadow-[0_12px_30px_-12px_rgba(255,215,106,0.8)] transition active:scale-[0.98] disabled:opacity-50"
        >
          Claim {LOYALTY_REWARD_LABEL}
        </button>
      ) : state.canCheckIn ? (
        <button
          type="button"
          onClick={() => void act("checkin")}
          disabled={busy}
          className="w-full rounded-full bg-green px-6 py-4 text-base font-extrabold text-black shadow-[0_12px_30px_-12px_rgba(63,191,114,0.8)] transition active:scale-[0.98] disabled:opacity-50"
        >
          Check in
        </button>
      ) : state.checkedInToday ? (
        <p className="rounded-2xl border border-line bg-bg-2 px-4 py-4 text-center text-sm font-bold text-muted">
          You&apos;re checked in for today ✓ See you next time!
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-2xl border border-line bg-bg-2 px-3 py-3">
          <p className="text-xl font-extrabold text-ink">{state.lifetimeVisits}</p>
          <p className="text-[10px] font-bold tracking-wider text-muted uppercase">Total visits</p>
        </div>
        <div className="rounded-2xl border border-line bg-bg-2 px-3 py-3">
          <p className="text-xl font-extrabold text-ink">{state.rewardsClaimed}</p>
          <p className="text-[10px] font-bold tracking-wider text-muted uppercase">
            Rewards claimed
          </p>
        </div>
      </div>

      <p className="text-center text-[11px] font-semibold text-muted">
        One check-in per day · every {LOYALTY_GOAL}rd visit gets {LOYALTY_REWARD_LABEL} · claiming
        resets your card.
      </p>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden>
      <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
