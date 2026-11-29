"use client";

import { animate, motion, useMotionValue } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { brand } from "@/lib/brand";
import { EVENTS, type CatalogEvent } from "@/lib/tickets";
import { ScrollReveal } from "./ScrollReveal";

const SWIPE = 70;

/** Home preview of ticket flyers — taps through to /tickets. */
export function HomeFlyers({ embedded = false }: { embedded?: boolean }) {
  const [events, setEvents] = useState<CatalogEvent[]>(EVENTS);
  const [index, setIndex] = useState(0);
  const x = useMotionValue(0);
  const event = events[index] || events[0];

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/events");
        const data = await res.json();
        if (!cancelled && Array.isArray(data.events) && data.events.length) {
          setEvents(data.events);
        }
      } catch {
        /* seed */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const go = useCallback(
    (dir: 1 | -1) => {
      setIndex((i) => {
        const next = i + dir;
        if (next < 0) return events.length - 1;
        if (next >= events.length) return 0;
        return next;
      });
      void animate(x, 0, { type: "spring", stiffness: 420, damping: 32 });
    },
    [x, events.length],
  );

  if (!event) return null;

  return (
    <section className="relative z-10 mx-auto max-w-lg px-5 py-7 text-center">
      {!embedded ? (
        <ScrollReveal>
          <p className="text-[10px] font-extrabold tracking-[0.24em] text-green uppercase">
            Upcoming
          </p>
          <h2 className="font-display mt-2 text-[clamp(1.55rem,6vw,2.15rem)] leading-[1.15] tracking-tight text-ink">
            Meanwhile, our tickets are ready for the next event.
          </h2>
          <p className="mt-2 text-sm font-semibold text-muted">Swipe the cover · tap to book</p>
        </ScrollReveal>
      ) : null}

      <ScrollReveal delay={embedded ? 0 : 0.08} className={embedded ? "mt-2" : "mt-5"}>
        <Link href="/tickets" className="block">
          <motion.div
            style={{ x }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.7}
            onDragEnd={(_, info) => {
              if (info.offset.x < -SWIPE || info.velocity.x < -500) go(1);
              else if (info.offset.x > SWIPE || info.velocity.x > 500) go(-1);
              else void animate(x, 0, { type: "spring", stiffness: 420, damping: 32 });
            }}
            className={`relative mx-auto aspect-[4/5] w-[88%] max-h-[48svh] cursor-grab overflow-hidden border border-line active:cursor-grabbing ${
              embedded ? "rounded-none shadow-none" : "rounded-2xl shadow-[var(--shadow)]"
            }`}
          >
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
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />
            <div className="absolute top-3 left-3">
              <Image src={brand.logoWhite} alt="" width={28} height={42} className="h-8 w-auto opacity-90" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-4 text-left text-white">
              <span className="rounded-full border border-white/20 bg-black/35 px-2.5 py-1 text-[10px] font-bold">
                {event.day} · {event.date}
              </span>
              <h3 className="font-display mt-2 text-2xl leading-none">{event.name}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-white/80">{event.blurb}</p>
            </div>
          </motion.div>
        </Link>

        <div className="mt-3 flex justify-center gap-1.5">
          {events.map((e, i) => (
            <span
              key={e.id}
              className={`h-1.5 rounded-full ${i === index ? "w-6 bg-pink" : "w-1.5 bg-ink/25"}`}
            />
          ))}
        </div>

        <Link
          href="/tickets"
          className={
            embedded
              ? "mt-5 inline-flex border border-white px-6 py-2.5 text-[11px] font-extrabold tracking-[0.16em] text-white uppercase transition hover:bg-white hover:text-black"
              : "mt-5 inline-flex rounded-full bg-green px-6 py-2.5 text-sm font-extrabold text-black transition hover:bg-orange"
          }
        >
          {embedded ? "See tickets & buy" : "See tickets & buy"}
        </Link>
      </ScrollReveal>
    </section>
  );
}
