"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { brand } from "@/lib/brand";
import { unpackEventBlurb } from "@/lib/gemini";
import {
  BOTH_EVENTS_SAVE,
  EVENTS,
  bothEventsPriceFrom,
  ticketOptionId,
  type CatalogEvent,
  type TicketMode,
} from "@/lib/tickets";

const SWIPE = 70;

type Props = {
  embedded?: boolean;
};

/** Compact book UI — smaller 4:5 flyer, Single/Couple steppers, safe buy bar. */
export function TicketsSwipe({ embedded = false }: Props) {
  const [events, setEvents] = useState<CatalogEvent[]>(EVENTS);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<TicketMode>("single");
  const [qty, setQty] = useState(1);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-120, 0, 120], [-4, 0, 4]);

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
        /* seed */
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

  const singlePrice = isBundle
    ? bothEventsPriceFrom(events, "single")
    : event?.singlePrice ?? 0;
  const couplePrice = isBundle
    ? bothEventsPriceFrom(events, "couple")
    : event?.couplePrice ?? 0;

  const unit = mode === "couple" ? couplePrice : singlePrice;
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

  function pickSingle(nextQty: number) {
    setMode("single");
    setQty(Math.max(1, Math.min(10, nextQty)));
  }

  function pickCouple(nextQty: number) {
    setMode("couple");
    setQty(Math.max(1, Math.min(10, nextQty)));
  }

  if (!events.length) {
    return <p className="px-2 py-6 text-center text-sm text-muted">No live events yet</p>;
  }

  return (
    <div
      className={
        embedded
          ? "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pb-[calc(4.75rem+env(safe-area-inset-bottom))]"
          : "mx-auto flex min-h-[100svh] max-w-md flex-col gap-2 overflow-y-auto px-4 pt-20 pb-[calc(5.5rem+env(safe-area-inset-bottom))]"
      }
    >
      <div className="relative w-full shrink-0">
        <motion.div
          style={{ x, rotate }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.7}
          onDragEnd={(_, info) => {
            if (info.offset.x < -SWIPE || info.velocity.x < -500) go(1);
            else if (info.offset.x > SWIPE || info.velocity.x > 500) go(-1);
            else void animate(x, 0, { type: "spring", stiffness: 420, damping: 32 });
          }}
          className="relative mx-auto aspect-[4/5] h-[min(48svh,21rem)] w-auto max-w-[88%] cursor-grab overflow-hidden rounded-2xl border border-line bg-bg-2 active:cursor-grabbing"
        >
          {isBundle ? (
            <BundleSlide events={events} mode={mode} />
          ) : (
            <EventSlide event={event!} blurb={copy.blurb} />
          )}
        </motion.div>

        <div className="mt-1.5 flex items-center justify-center gap-1">
          {Array.from({ length: slideCount }).map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={i === events.length ? "Both events" : events[i]?.name || "Event"}
              onClick={() => setIndex(i)}
              className={`h-1 rounded-full transition-all ${
                i === index ? "w-4 bg-pink" : "w-1 bg-ink/25"
              }`}
            />
          ))}
        </div>
      </div>

      {!isBundle && event ? (
        <section className="shrink-0 px-0.5">
          <p className="text-sm font-extrabold text-ink">
            {event.name}
            <span className="text-xs font-semibold text-muted">
              {" "}
              · {event.day} · {event.date}
            </span>
          </p>
          <p className="mt-1 line-clamp-3 text-xs font-semibold leading-snug text-muted">
            {copy.details || copy.blurb}
          </p>
        </section>
      ) : null}

      {isBundle ? (
        <p className="shrink-0 text-xs font-semibold text-orange">
          Exclusive · {events[0]?.name} + {events[1]?.name} · save ₹{BOTH_EVENTS_SAVE}
        </p>
      ) : null}

      <div className="grid shrink-0 grid-cols-2 gap-2">
        <QtyCard
          label="Single"
          price={singlePrice}
          active={mode === "single"}
          qty={mode === "single" ? qty : 0}
          onMinus={() => pickSingle(mode === "single" ? qty - 1 : 1)}
          onPlus={() => pickSingle(mode === "single" ? qty + 1 : 1)}
          tone="green"
        />
        <QtyCard
          label="Couple"
          price={couplePrice}
          active={mode === "couple"}
          qty={mode === "couple" ? qty : 0}
          onMinus={() => pickCouple(mode === "couple" ? qty - 1 : 1)}
          onPlus={() => pickCouple(mode === "couple" ? qty + 1 : 1)}
          tone="pink"
        />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 px-4 pt-2 backdrop-blur-md pb-[max(0.65rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-md flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-bold text-muted">
                {mode === "couple" ? "Couple" : "Single"} · {qty} × ₹{unit}
              </p>
              <p className="text-base font-extrabold leading-none text-ink">₹{total}</p>
            </div>
            <Link
              href={`/checkout?ticket=${checkoutId}&qty=${qty}`}
              className="rounded-full bg-orange px-5 py-2.5 text-sm font-extrabold text-black"
            >
              Buy
            </Link>
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() =>
                mode === "couple"
                  ? pickCouple(qty - 1)
                  : pickSingle(qty - 1)
              }
              className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-sm font-bold"
            >
              −
            </button>
            <span className="min-w-6 text-center text-sm font-extrabold tabular-nums">{qty}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() =>
                mode === "couple"
                  ? pickCouple(qty + 1)
                  : pickSingle(qty + 1)
              }
              className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-sm font-bold"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function QtyCard({
  label,
  price,
  active,
  qty,
  onMinus,
  onPlus,
  tone,
}: {
  label: string;
  price: number;
  active: boolean;
  qty: number;
  onMinus: () => void;
  onPlus: () => void;
  tone: "green" | "pink";
}) {
  const ring = active
    ? tone === "green"
      ? "border-green/50 bg-green/10"
      : "border-pink/50 bg-pink/10"
    : "border-line bg-bg-2";

  return (
    <button
      type="button"
      onClick={() => {
        if (!active) onPlus();
      }}
      className={`rounded-2xl border px-3 py-2.5 text-left transition ${ring}`}
    >
      <p className="text-[10px] font-extrabold tracking-wide text-muted uppercase">{label}</p>
      <p className="mt-0.5 text-lg font-extrabold text-ink">₹{price}</p>
      <div
        className="mt-2 flex items-center justify-center rounded-full border border-line bg-bg"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label={`${label} decrease`}
          onClick={onMinus}
          disabled={active && qty <= 1}
          className="flex h-7 w-8 items-center justify-center text-sm font-bold disabled:opacity-30"
        >
          −
        </button>
        <span className="min-w-5 text-center text-xs font-extrabold tabular-nums">
          {active ? qty : 0}
        </span>
        <button
          type="button"
          aria-label={`${label} increase`}
          onClick={onPlus}
          disabled={active && qty >= 10}
          className="flex h-7 w-8 items-center justify-center text-sm font-bold disabled:opacity-30"
        >
          +
        </button>
      </div>
    </button>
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
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/30" />
      <div className="absolute top-2 left-2">
        <Image src={brand.logoWhite} alt="" width={24} height={36} className="h-7 w-auto opacity-90" />
      </div>
      <div className="absolute inset-x-0 bottom-0 p-2.5 text-white">
        <div className="mb-1 flex gap-1">
          <span className="rounded-full border border-white/20 bg-black/40 px-2 py-0.5 text-[9px] font-bold">
            {event.day} · {event.date}
          </span>
          <span className="rounded-full bg-orange px-2 py-0.5 text-[9px] font-extrabold text-black">
            LIVE
          </span>
        </div>
        <h2 className="font-display text-xl leading-none">{event.name}</h2>
        <p className="mt-1 line-clamp-1 text-[10px] text-white/80">{blurb}</p>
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
      <div className="absolute inset-0 flex flex-col p-2.5 text-white">
        <div className="flex items-start justify-between">
          <Image src={brand.logoWhite} alt="" width={22} height={32} className="h-6 w-auto opacity-90" />
          <span className="rounded-full bg-cinema-yellow px-2 py-0.5 text-[9px] font-extrabold text-black">
            Exclusive
          </span>
        </div>
        <h2 className="font-display mt-2 text-xl leading-none">Both nights</h2>
        <p className="mt-1 text-[10px] font-semibold text-white/70">
          Save ₹{BOTH_EVENTS_SAVE} · ₹{price}
        </p>
        <div className="relative mt-auto mb-1 flex h-[52%] items-end justify-center">
          <MiniFlyer event={a} className="absolute left-[8%] bottom-[6%] w-[40%] -rotate-6" />
          <MiniFlyer event={b} className="absolute right-[8%] bottom-[10%] w-[40%] rotate-6" />
        </div>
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
      className={`relative aspect-[4/5] overflow-hidden rounded-lg border border-white/25 shadow-lg ${className || ""}`}
    >
      {event.flyerUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={event.flyerUrl} alt={event.name} className="h-full w-full object-cover" />
      ) : (
        <div className="h-full w-full" style={{ background: event.flyerGradient }} />
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1.5">
        <p className="truncate text-[9px] font-extrabold text-white">{event.name}</p>
      </div>
    </div>
  );
}
