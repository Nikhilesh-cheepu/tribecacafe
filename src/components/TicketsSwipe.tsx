"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import { brand } from "@/lib/brand";
import {
  EVENTS,
  WEEKEND,
  upsellAddAmount,
  type EventId,
} from "@/lib/tickets";
import { ScrollReveal } from "./ScrollReveal";

const SWIPE = 90;

export function TicketsSwipe() {
  const [index, setIndex] = useState(0);
  const [wantWeekend, setWantWeekend] = useState(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-160, 0, 160], [-8, 0, 8]);
  const event = EVENTS[index];
  const addAmt = upsellAddAmount(event.price, WEEKEND.price);
  const payPrice = wantWeekend ? WEEKEND.price : event.price;
  const checkoutId = wantWeekend ? "weekend" : event.id;

  const go = useCallback(
    (dir: 1 | -1) => {
      setWantWeekend(false);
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

  return (
    <div className="mx-auto w-full max-w-md px-4 pt-24 pb-28">
      <ScrollReveal className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.22em] text-orange uppercase">
            Tickets
          </p>
          <h1 className="font-display mt-1 text-3xl tracking-tight text-ink">
            Weekend nights
          </h1>
        </div>
        <p className="text-xs font-bold text-muted">
          {index + 1}/{EVENTS.length} · swipe
        </p>
      </ScrollReveal>

      <div className="swipe-track relative">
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
          className="flyer-ratio relative cursor-grab overflow-hidden rounded-[1.75rem] border border-line bg-bg-2 shadow-[var(--shadow)] active:cursor-grabbing"
        >
          <div className="absolute inset-0" style={{ background: event.flyerGradient }} />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_18%,rgba(255,255,255,0.16),transparent_42%)]" />
          <div className="absolute top-4 left-4">
            <Image src={brand.logoWhite} alt="" width={40} height={58} className="h-12 w-auto opacity-90" />
          </div>
          <div className="absolute inset-0 flex flex-col justify-between p-5 pt-20 text-white">
            <div className="flex items-start justify-between">
              <span className="rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[11px] font-bold tracking-wide backdrop-blur">
                {event.day} · {event.date}
              </span>
              <span className="rounded-full bg-orange px-3 py-1 text-[11px] font-extrabold text-black">
                LIVE
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">
                Tribeca Cafe · Kompally
              </p>
              <h2 className="font-display mt-2 text-4xl leading-none tracking-tight md:text-5xl">
                {event.name}
              </h2>
              <p className="mt-3 max-w-[90%] text-sm text-white/85">{event.blurb}</p>
            </div>
          </div>
        </motion.div>

        <div className="mt-4 flex items-center justify-center gap-2">
          {EVENTS.map((e, i) => (
            <button
              key={e.id}
              type="button"
              aria-label={`Show ${e.name}`}
              onClick={() => {
                setWantWeekend(false);
                setIndex(i);
              }}
              className={`h-2 rounded-full transition-all ${
                i === index ? "w-7 bg-pink" : "w-2 bg-ink/25"
              }`}
            />
          ))}
        </div>
      </div>

      <motion.div
        key={event.id + String(wantWeekend)}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mt-6 rounded-[1.5rem] border border-line bg-bg-2 p-5 shadow-[var(--shadow)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-muted">
              {wantWeekend ? WEEKEND.name : event.name}
            </p>
            <p className="font-display mt-1 text-3xl tracking-tight text-ink">
              ₹{payPrice}
              <span className="ml-1 text-sm font-semibold text-muted">/ person</span>
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${
              wantWeekend ? "bg-green text-black" : "bg-blue/20 text-blue"
            }`}
          >
            {wantWeekend ? "2 days" : "1 day"}
          </span>
        </div>

        {!wantWeekend ? (
          <button
            type="button"
            onClick={() => setWantWeekend(true)}
            className="mt-4 flex w-full items-center justify-between gap-3 rounded-2xl border border-pink/30 bg-pink/10 px-4 py-3.5 text-left transition hover:bg-pink/15"
          >
            <div>
              <p className="text-sm font-bold text-ink">Add ₹{addAmt} → both nights</p>
              <p className="mt-0.5 text-xs text-muted">
                Unlock {WEEKEND.name} for ₹{WEEKEND.price} (save ₹99)
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-pink px-3 py-1.5 text-xs font-bold text-white">
              Add
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setWantWeekend(false)}
            className="mt-4 w-full rounded-2xl border border-line px-4 py-3 text-left text-sm font-semibold text-muted transition hover:text-ink"
          >
            ← Keep only {event.name} (₹{event.price})
          </button>
        )}

        <EventPills
          active={wantWeekend ? "weekend" : event.id}
          onPick={(id) => {
            if (id === "weekend") setWantWeekend(true);
            else {
              setWantWeekend(false);
              setIndex(EVENTS.findIndex((e) => e.id === id));
            }
          }}
        />
      </motion.div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-muted">
              {wantWeekend ? WEEKEND.name : event.name}
            </p>
            <p className="font-display text-xl text-ink">₹{payPrice}</p>
          </div>
          <Link
            href={`/checkout?ticket=${checkoutId}`}
            className="rounded-full bg-orange px-6 py-3.5 text-sm font-extrabold tracking-wide text-black transition hover:bg-pink hover:text-white"
          >
            Book now · pay at venue
          </Link>
        </div>
      </div>
    </div>
  );
}

function EventPills({
  active,
  onPick,
}: {
  active: EventId | "weekend";
  onPick: (id: EventId | "weekend") => void;
}) {
  const pills: Array<{ id: EventId | "weekend"; label: string }> = [
    { id: "folk", label: "Folk Night" },
    { id: "sundowner", label: "Sundowner" },
    { id: "weekend", label: "Both ₹499" },
  ];

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {pills.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onPick(p.id)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
            active === p.id ? "bg-white text-black" : "bg-bg text-muted hover:text-ink"
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
