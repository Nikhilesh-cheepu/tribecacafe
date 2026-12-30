"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatTicketPrice, type CatalogEvent } from "@/lib/tickets";
import { EventsComingSoon } from "./EventsComingSoon";

/** BookMyShow-style horizontal event posters for the home page. */
export function HomeShowtimes() {
  const [events, setEvents] = useState<CatalogEvent[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/events", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && Array.isArray(data.events)) {
          setEvents(data.events);
        }
      } catch {
        /* keep empty */
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loaded) return null;

  if (!events.length) {
    return (
      <section id="tickets" className="relative bg-black px-5 py-16 md:py-24">
        <EventsComingSoon />
      </section>
    );
  }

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
            href={`/tickets?event=${encodeURIComponent(event.id)}`}
            className="group w-[42vw] max-w-[200px] shrink-0 sm:w-[180px] md:max-w-[220px]"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] border border-white/10 bg-bg-2 shadow-[0_18px_40px_-24px_rgba(236,64,122,0.55)] transition duration-300 group-hover:-translate-y-1 group-hover:border-pink/50">
              {event.flyerUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={event.flyerUrl}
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
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10">
                <span className="inline-flex rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white">
                  {event.day} · {event.date}
                </span>
              </div>
            </div>
            <p className="mt-3 line-clamp-1 text-sm font-extrabold text-white">{event.name}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-white/45">
              Single {formatTicketPrice(event.singlePrice)} · Couple {formatTicketPrice(event.couplePrice)}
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
