"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { brand } from "@/lib/brand";
import { unpackEventBlurb } from "@/lib/gemini";
import {
  BOTH_EVENTS_SAVE,
  COUPLE_NOTE,
  EVENTS,
  bothEventsPriceFrom,
  ticketOptionId,
  type CatalogEvent,
  type TicketMode,
} from "@/lib/tickets";

const SWIPE = 70;
const QTY_CHIPS = [1, 2, 3, 4, 5] as const;

type Props = {
  embedded?: boolean;
};

/** Compact book UI — swipe flyer only (exact 4:5). Bundle is the last swipe. */
export function TicketsSwipe({ embedded = false }: Props) {
  const [events, setEvents] = useState<CatalogEvent[]>(EVENTS);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<TicketMode>("single");
  const [qty, setQty] = useState(1);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-120, 0, 120], [-5, 0, 5]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/events");
        const data = await res.json();
        if (!cancelled && Array.isArray(data.events) && data.events.length) {
          setEvents(data.events);
          setIndex(0);
        }
      } catch {
        /* keep seed */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const canBoth = events.length >= 2;
  const slideCount = events.length + (canBoth ? 1 : 0);
  const isBundle = canBoth && index === events.length;
  const event = isBundle ? null : events[index] || events[0];
  const copy = unpackEventBlurb(event?.blurb);

  const unit = useMemo(() => {
    if (isBundle && canBoth) return bothEventsPriceFrom(events, mode);
    if (!event) return 0;
    return mode === "couple" ? event.couplePrice : event.singlePrice;
  }, [isBundle, mode, event, events, canBoth]);

  const total = unit * qty;
  const checkoutId =
    isBundle && canBoth
      ? ticketOptionId("weekend", mode)
      : ticketOptionId(event?.id || events[0]?.id || "folk", mode);

  const go = useCallback(
    (dir: 1 | -1) => {
      setIndex((i) => {
        const next = i + dir;
        if (next < 0) return slideCount - 1;
        if (next >= slideCount) return 0;
        return next;
      });
      void animate(x, 0, { type: "spring", stiffness: 420, damping: 32 });
    },
    [x, slideCount],
  );

  if (!events.length) {
    return <p className="px-2 py-8 text-center text-sm text-muted">No live events yet</p>;
  }

  return (
    <div
      className={
        embedded
          ? "flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-20"
          : "mx-auto flex min-h-[100svh] max-w-md flex-col gap-3 overflow-y-auto px-4 pt-20 pb-[5.5rem]"
      }
    >
      <div className="swipe-track relative w-full shrink-0">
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
          className="relative mx-auto aspect-[4/5] w-[min(92%,22rem)] cursor-grab overflow-hidden rounded-2xl border border-line bg-bg-2 shadow-[var(--shadow)] active:cursor-grabbing"
        >
          {isBundle ? (
            <BundleSlide events={events} mode={mode} />
          ) : (
            <EventSlide event={event!} blurb={copy.blurb} />
          )}
        </motion.div>

        <div className="mt-2.5 flex items-center justify-center gap-1.5">
          {Array.from({ length: slideCount }).map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={i === events.length ? "Both events" : events[i]?.name || "Event"}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-6 bg-pink" : "w-1.5 bg-ink/25"
              }`}
            />
          ))}
        </div>
      </div>

      {!isBundle && event ? (
        <section className="shrink-0 rounded-2xl border border-line bg-bg-2 px-3.5 py-3">
          <p className="text-[10px] font-extrabold tracking-[0.18em] text-green uppercase">
            Event details
          </p>
          <h3 className="mt-1 text-base font-extrabold text-ink">{event.name}</h3>
          <p className="mt-1 text-[11px] font-bold text-muted">
            {event.day} · {event.date} · Tribeca Cafe, Kompally
          </p>
          <p className="mt-2 text-xs font-semibold leading-relaxed text-white/75">
            {copy.details || copy.blurb}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <span className="rounded-full border border-line px-2.5 py-1 text-[10px] font-bold text-muted">
              Single ₹{event.singlePrice}
            </span>
            <span className="rounded-full border border-line px-2.5 py-1 text-[10px] font-bold text-muted">
              Couple ₹{event.couplePrice}
            </span>
          </div>
        </section>
      ) : null}

      {isBundle ? (
        <section className="shrink-0 rounded-2xl border border-orange/35 bg-orange/10 px-3.5 py-3">
          <p className="text-[10px] font-extrabold tracking-[0.18em] text-orange uppercase">
            Exclusive price
          </p>
          <h3 className="mt-1 text-base font-extrabold text-ink">Both nights bundle</h3>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-white/70">
            {events[0]?.name} + {events[1]?.name}. Save ₹{BOTH_EVENTS_SAVE} vs buying separately.
          </p>
        </section>
      ) : null}

      <div className="flex shrink-0 gap-1.5">
        <Chip
          active={mode === "single"}
          label="Single"
          sub={`₹${
            isBundle
              ? bothEventsPriceFrom(events, "single")
              : event?.singlePrice ?? 0
          }`}
          onClick={() => setMode("single")}
          tone="green"
        />
        <Chip
          active={mode === "couple"}
          label="Couple"
          sub={`₹${
            isBundle
              ? bothEventsPriceFrom(events, "couple")
              : event?.couplePrice ?? 0
          }`}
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
                qty === n ? "bg-blue text-white" : "border border-line bg-bg-2 text-muted"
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
        {isBundle
          ? `Both nights · ${mode === "couple" ? "Couple" : "Single"}`
          : `${event?.day} · ${event?.date}`}
      </p>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-4 py-2.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-bold text-muted">
              {qty} × ₹{unit}
              {isBundle ? " · exclusive" : ""}
            </p>
            <p className="font-display text-lg leading-none text-ink">₹{total}</p>
          </div>
          <Link
            href={`/checkout?ticket=${checkoutId}&qty=${qty}`}
            className="rounded-full bg-orange px-5 py-2.5 text-sm font-extrabold text-black transition hover:bg-pink hover:text-white"
          >
            Buy tickets
          </Link>
        </div>
      </div>
    </div>
  );
}

function EventSlide({ event, blurb }: { event: CatalogEvent; blurb: string }) {
  return (
    <>
      {event.flyerUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.flyerUrl}
          alt={event.name}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0" style={{ background: event.flyerGradient }} />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/35" />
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
          <p className="mt-2 line-clamp-2 text-xs text-white/85">{blurb}</p>
          <p className="mt-3 text-[10px] font-bold tracking-wide text-white/55 uppercase">
            Swipe for next →
          </p>
        </div>
      </div>
    </>
  );
}

function BundleSlide({
  events,
  mode,
}: {
  events: CatalogEvent[];
  mode: TicketMode;
}) {
  const a = events[0];
  const b = events[1];
  const price = bothEventsPriceFrom(events, mode);

  return (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(255,167,38,0.35),transparent_55%),radial-gradient(ellipse_at_80%_70%,rgba(236,64,122,0.3),transparent_50%),#0a0a0a]" />
      <div className="absolute inset-0 flex flex-col p-4 text-white">
        <div className="flex items-start justify-between">
          <Image src={brand.logoWhite} alt="" width={28} height={42} className="h-8 w-auto opacity-90" />
          <span className="rounded-full bg-cinema-yellow px-2.5 py-1 text-[10px] font-extrabold text-black">
            Exclusive price
          </span>
        </div>

        <p className="mt-4 text-[10px] font-bold tracking-[0.2em] text-white/60 uppercase">
          Weekend bundle
        </p>
        <h2 className="font-display mt-1 text-[1.85rem] leading-none">Both nights</h2>
        <p className="mt-2 text-xs font-semibold text-white/70">
          Save ₹{BOTH_EVENTS_SAVE} · ₹{price} {mode}
        </p>

        <div className="relative mt-auto mb-2 flex h-[48%] items-end justify-center">
          <MiniFlyer
            event={a}
            className="absolute left-[6%] bottom-[8%] w-[42%] -rotate-6"
          />
          <MiniFlyer
            event={b}
            className="absolute right-[6%] bottom-[14%] w-[42%] rotate-6"
          />
        </div>

        <p className="text-center text-[10px] font-bold tracking-wide text-white/50 uppercase">
          Swipe back for single nights →
        </p>
      </div>
    </>
  );
}

function MiniFlyer({
  event,
  className,
}: {
  event: CatalogEvent;
  className?: string;
}) {
  return (
    <div
      className={`relative aspect-[4/5] overflow-hidden rounded-xl border border-white/25 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.85)] ${className || ""}`}
    >
      {event.flyerUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={event.flyerUrl} alt={event.name} className="h-full w-full object-cover" />
      ) : (
        <div className="h-full w-full" style={{ background: event.flyerGradient }} />
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2">
        <p className="truncate text-[10px] font-extrabold text-white">{event.name}</p>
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
