"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { brand } from "@/lib/brand";
import {
  BOTH_EVENTS_SAVE,
  COUPLE_NOTE,
  EVENTS,
  bothEventsPrice,
  ticketOptionId,
  type EventId,
  type TicketMode,
} from "@/lib/tickets";

const SWIPE = 70;
const QTY_CHIPS = [1, 2, 3, 4, 5] as const;

type Scope = EventId | "weekend";

type Props = {
  embedded?: boolean;
};

/** Compact book UI — designed to fit one phone viewport with hub tabs + sticky buy bar */
export function TicketsSwipe({ embedded = false }: Props) {
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<TicketMode>("single");
  const [both, setBoth] = useState(false);
  const [qty, setQty] = useState(1);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-120, 0, 120], [-5, 0, 5]);
  const event = EVENTS[index];

  const unit = useMemo(() => {
    if (both) return bothEventsPrice(mode);
    return mode === "couple" ? event.couplePrice : event.singlePrice;
  }, [both, mode, event]);

  const total = unit * qty;
  const scope: Scope = both ? "weekend" : event.id;
  const checkoutId = ticketOptionId(scope, mode);

  const go = useCallback(
    (dir: 1 | -1) => {
      setBoth(false);
      setIndex((i) => {
        const next = i + dir;
        if (next < 0) return EVENTS.length - 1;
        if (next >= EVENTS.length) return 0;
        return next;
      });
      void animate(x, 0, { type: "spring", stiffness: 420, damping: 32 });
    },
    [x],
  );

  const prev = EVENTS[(index - 1 + EVENTS.length) % EVENTS.length];
  const next = EVENTS[(index + 1) % EVENTS.length];

  return (
    <div
      className={
        embedded
          ? "flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden pb-0"
          : "mx-auto flex h-[100svh] max-w-md flex-col px-4 pt-20 pb-[4.25rem]"
      }
    >
      {/* Wide swipeable flyer with side peeks */}
      <div className="swipe-track relative w-full shrink-0">
        <div className="relative mx-auto w-full max-w-none px-1">
          {/* Peek cards */}
          <div
            aria-hidden
            className="pointer-events-none absolute top-3 bottom-3 left-0 w-[8%] overflow-hidden rounded-l-xl opacity-40"
            style={{ background: prev.flyerGradient }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute top-3 bottom-3 right-0 w-[8%] overflow-hidden rounded-r-xl opacity-40"
            style={{ background: next.flyerGradient }}
          />

          <motion.div
            style={{ x, rotate }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.72}
            onDragEnd={(_, info) => {
              if (info.offset.x < -SWIPE || info.velocity.x < -500) go(1);
              else if (info.offset.x > SWIPE || info.velocity.x > 500) go(-1);
              else void animate(x, 0, { type: "spring", stiffness: 420, damping: 32 });
            }}
            className="relative mx-auto aspect-[4/5] w-[84%] max-h-[42svh] cursor-grab overflow-hidden rounded-2xl border border-line bg-bg-2 shadow-[var(--shadow)] active:cursor-grabbing"
          >
            <div className="absolute inset-0" style={{ background: event.flyerGradient }} />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_18%,rgba(255,255,255,0.14),transparent_42%)]" />
            <div className="absolute top-3 left-3">
              <Image src={brand.logoWhite} alt="" width={32} height={48} className="h-9 w-auto opacity-90" />
            </div>
            <div className="absolute inset-0 flex flex-col justify-between p-4 pt-14 text-white">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full border border-white/20 bg-black/35 px-2.5 py-1 text-[10px] font-bold backdrop-blur">
                  {event.day} · {event.date}
                </span>
                <span className="rounded-full bg-orange px-2.5 py-1 text-[10px] font-extrabold text-black">
                  LIVE
                </span>
              </div>
              <div>
                <p className="text-[10px] font-semibold tracking-[0.16em] text-white/70 uppercase">
                  Tribeca · Kompally
                </p>
                <h2 className="font-display mt-1 text-[2rem] leading-none">{event.name}</h2>
                <p className="mt-2 line-clamp-2 text-xs text-white/85">{event.blurb}</p>
                <p className="mt-3 text-[10px] font-bold tracking-wide text-white/55 uppercase">
                  Swipe for next →
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-2 flex items-center justify-center gap-1.5">
          {EVENTS.map((e, i) => (
            <button
              key={e.id}
              type="button"
              aria-label={e.name}
              onClick={() => {
                setBoth(false);
                setIndex(i);
              }}
              className={`h-1.5 rounded-full transition-all ${
                !both && i === index ? "w-6 bg-pink" : "w-1.5 bg-ink/25"
              }`}
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setBoth(true)}
        className={`shrink-0 rounded-xl border px-3 py-2 text-left transition ${
          both ? "border-orange bg-orange/15" : "border-line bg-bg-2"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold text-ink">Both events</p>
            <p className="text-[10px] font-semibold text-muted">
              Folk + Sundowner · save ₹{BOTH_EVENTS_SAVE}
            </p>
          </div>
          <span className="rounded-full bg-orange px-2 py-0.5 text-[10px] font-extrabold text-black">
            −₹{BOTH_EVENTS_SAVE}
          </span>
        </div>
      </button>

      <div className="flex shrink-0 gap-1.5">
        <Chip
          active={mode === "single"}
          label="Single"
          sub={`₹${both ? bothEventsPrice("single") : event.singlePrice}`}
          onClick={() => setMode("single")}
          tone="green"
        />
        <Chip
          active={mode === "couple"}
          label="Couple"
          sub={`₹${both ? bothEventsPrice("couple") : event.couplePrice}`}
          onClick={() => setMode("couple")}
          tone="pink"
        />
      </div>
      {mode === "couple" ? (
        <p className="shrink-0 text-center text-[10px] font-bold text-orange">{COUPLE_NOTE}</p>
      ) : null}

      <div className="shrink-0">
        <div className="flex flex-wrap items-center gap-1.5">
          {QTY_CHIPS.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setQty(n)}
              className={`h-8 min-w-8 rounded-full px-2.5 text-xs font-extrabold transition ${
                qty === n
                  ? "bg-blue text-white"
                  : "border border-line bg-bg-2 text-muted"
              }`}
            >
              {n}
            </button>
          ))}
          <div className="ml-auto flex items-center rounded-full border border-line bg-bg-2">
            <button
              type="button"
              aria-label="Decrease"
              disabled={qty <= 1}
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="flex h-8 w-8 items-center justify-center text-base font-bold disabled:opacity-30"
            >
              −
            </button>
            <span className="min-w-5 text-center text-xs font-extrabold">{qty}</span>
            <button
              type="button"
              aria-label="Increase"
              disabled={qty >= 10}
              onClick={() => setQty((q) => Math.min(10, q + 1))}
              className="flex h-8 w-8 items-center justify-center text-base font-bold disabled:opacity-30"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <p className="shrink-0 text-center text-[10px] font-bold text-muted">
        {both
          ? `Both nights · ${mode === "couple" ? "Couple" : "Single"}`
          : `${event.day} · ${event.date}`}
      </p>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-4 py-2 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-bold text-muted">
              {qty} × ₹{unit}
            </p>
            <p className="font-display text-lg leading-none text-ink">₹{total}</p>
          </div>
          <Link
            href={`/checkout?ticket=${checkoutId}&qty=${qty}`}
            className="rounded-full bg-orange px-5 py-2.5 text-sm font-extrabold text-black transition hover:bg-pink hover:text-white"
          >
            Buy · pay at venue
          </Link>
        </div>
      </div>
    </div>
  );
}

function Chip({
  active,
  label,
  sub,
  onClick,
  tone,
}: {
  active: boolean;
  label: string;
  sub: string;
  onClick: () => void;
  tone: "green" | "pink";
}) {
  const on = tone === "green" ? "bg-green text-black" : "bg-pink text-white";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 rounded-xl px-2.5 py-2 text-left transition ${
        active ? on : "border border-line bg-bg-2 text-muted"
      }`}
    >
      <span className="block text-[10px] font-extrabold uppercase">{label}</span>
      <span className={`mt-0.5 block text-sm font-extrabold ${active ? "" : "text-ink"}`}>
        {sub}
      </span>
    </button>
  );
}
