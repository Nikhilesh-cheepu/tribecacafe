"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EVENTS, type CatalogEvent } from "@/lib/tickets";

/** BookMyShow-style horizontal event posters for the home page. */
export function HomeShowtimes() {
  const [events, setEvents] = useState<CatalogEvent[]>(EVENTS);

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

  if (!events.length) return null;

  return (
    <section id="tickets" className="relative bg-black px-0 py-12 md:py-16">
      <div className="mx-auto flex max-w-6xl items-end justify-between px-5 md:px-8">
        <div>
          <p className="text-[11px] font-extrabold tracking-[0.2em] text-pink uppercase">
            Now showing
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white md:text-3xl">
            Events
          </h2>
        </div>
        <Link
          href="/tickets"
          className="text-xs font-extrabold text-cinema-yellow transition hover:text-white"
        >
          See all →
        </Link>
      </div>

      <div className="mt-6 flex gap-4 overflow-x-auto px-5 pb-2 md:gap-5 md:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {events.map((event) => (
          <Link
            key={event.id}
            href="/tickets"
            className="group w-[42vw] max-w-[200px] shrink-0 sm:w-[180px] md:max-w-[220px]"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] border border-white/10 bg-bg-2 shadow-[0_18px_40px_-24px_rgba(236,64,122,0.55)] transition duration-300 group-hover:-translate-y-1 group-hover:border-pink/50">
              {event.flyerUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={event.flyerUrl}
                  alt={event.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                />
              ) : (
                <div
                  className="absolute inset-0"
                  style={{ background: event.flyerGradient }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10" />
              <span
                className="absolute top-3 left-3 rounded-full px-2.5 py-1 text-[10px] font-extrabold text-black"
                style={{ background: event.accent }}
              >
                ₹{event.singlePrice}
              </span>
              <div className="absolute inset-x-0 bottom-0 p-3">
                <span className="inline-flex rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                  {event.day} · {event.date}
                </span>
              </div>
            </div>
            <p className="mt-3 line-clamp-1 text-sm font-extrabold text-white">{event.name}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-white/45">
              Single ₹{event.singlePrice} · Couple ₹{event.couplePrice}
            </p>
            <span className="mt-2 inline-flex rounded-full bg-pink px-3.5 py-1.5 text-[11px] font-extrabold text-white transition group-hover:bg-cinema-yellow group-hover:text-black">
              Book
            </span>
          </Link>
        ))}

        <Link
          href="/tickets"
          className="flex aspect-[4/5] w-[42vw] max-w-[200px] shrink-0 flex-col items-center justify-center gap-2 rounded-[1.25rem] border border-dashed border-white/20 bg-white/[0.03] sm:w-[180px] md:max-w-[220px] transition hover:border-green hover:bg-green/10"
        >
          <span className="text-2xl text-green">+</span>
          <span className="text-xs font-extrabold text-white/70">All tickets</span>
        </Link>
      </div>
    </section>
  );
}
