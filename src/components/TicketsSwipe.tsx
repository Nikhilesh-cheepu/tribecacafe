"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { unpackEventBlurb } from "@/lib/gemini";
import { brand } from "@/lib/brand";
import { absoluteUrl, shareOrCopy } from "@/lib/share";
import {
  BOTH_EVENTS_SAVE,
  bothEventsPriceFrom,
  encodeCart,
  eventSharePath,
  formatTicketPrice,
  type CatalogEvent,
} from "@/lib/tickets";

const SWIPE = 70;

type Props = {
  embedded?: boolean;
};

/** Compact book UI — cover is always the admin-uploaded flyer for that event. */
export function TicketsSwipe({ embedded = false }: Props) {
  const params = useSearchParams();
  const [events, setEvents] = useState<CatalogEvent[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [index, setIndex] = useState(0);
  const [singleQty, setSingleQty] = useState(1);
  const [coupleQty, setCoupleQty] = useState(0);
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-120, 0, 120], [-4, 0, 4]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/events", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && Array.isArray(data.events)) {
          setEvents(data.events as CatalogEvent[]);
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

  useEffect(() => {
    const ev = params.get("event")?.trim();
    if (!ev || !events.length) return;
    if (ev === "weekend" || ev === "both") {
      if (events.length >= 2) setIndex(events.length);
      return;
    }
    const i = events.findIndex((e) => e.id === ev);
    if (i >= 0) setIndex(i);
  }, [events, params]);

  const canBoth = events.length >= 2;
  const slideCount = events.length + (canBoth ? 1 : 0);
  const isBundle = canBoth && index === events.length;
  const event = isBundle ? null : events[index] || events[0];
  const copy = unpackEventBlurb(event?.blurb);
  const eventId = isBundle ? "weekend" : event?.id || "folk";

  const singlePrice = isBundle
    ? bothEventsPriceFrom(events, "single")
    : event?.singlePrice ?? 0;
  const couplePrice = isBundle
    ? bothEventsPriceFrom(events, "couple")
    : event?.couplePrice ?? 0;

  const total = useMemo(
    () => singleQty * singlePrice + coupleQty * couplePrice,
    [singleQty, coupleQty, singlePrice, couplePrice],
  );

  const canBuy = singleQty + coupleQty > 0;
  const checkoutTicket = encodeCart({
    eventId,
    singleQty,
    coupleQty: coupleQty,
  });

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

  const summaryBits: string[] = [];
  if (singleQty > 0) summaryBits.push(`${singleQty} single`);
  if (coupleQty > 0) summaryBits.push(`${coupleQty} couple`);

  async function onShare() {
    const path = eventSharePath(eventId);
    const url = absoluteUrl(path);
    const title = isBundle
      ? "Both nights · Tribeca Cafe"
      : `${event?.name || "Event"} · Tribeca Cafe`;
    try {
      const mode = await shareOrCopy({
        title,
        text: `Book ${title}`,
        url,
      });
      setShareMsg(mode === "copied" ? "Link copied" : "Shared");
      window.setTimeout(() => setShareMsg(null), 2000);
    } catch {
      /* cancelled */
    }
  }

  if (!loaded) {
    return <p className="px-2 py-6 text-center text-sm text-muted">Loading tickets…</p>;
  }
  if (!events.length) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-2 py-10 text-center">
        <p className="font-display text-2xl font-extrabold tracking-tight text-ink">
          Events coming soon
        </p>
        <p className="mt-2 text-sm font-semibold text-muted">Stay tuned</p>
      </div>
    );
  }

  return (
    <div
      className={
        embedded
          ? "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pb-[calc(4.25rem+env(safe-area-inset-bottom))]"
          : "mx-auto flex min-h-[100svh] max-w-md flex-col gap-2 overflow-y-auto px-4 pt-20 pb-[calc(5rem+env(safe-area-inset-bottom))]"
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
          className="relative mx-auto aspect-[4/5] h-[min(52svh,23rem)] w-auto max-w-[90%] cursor-grab overflow-hidden rounded-2xl border border-line bg-bg-2 active:cursor-grabbing"
        >
          {isBundle ? (
            <BundleSlide events={events} />
          ) : (
            <EventSlide key={event!.id} event={event!} />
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
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 text-sm font-extrabold text-ink">
              {event.name}
              <span className="text-xs font-semibold text-muted">
                {" "}
                · {event.day} · {event.date}
              </span>
            </p>
            <button
              type="button"
              onClick={() => void onShare()}
              className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[10px] font-extrabold text-muted transition hover:text-ink"
            >
              Share
            </button>
          </div>
          <p className="mt-1 line-clamp-3 text-xs font-semibold leading-snug text-muted">
            {copy.details || copy.blurb}
          </p>
          {shareMsg ? (
            <p className="mt-1 text-[10px] font-bold text-green">{shareMsg}</p>
          ) : null}
        </section>
      ) : (
        <div className="flex shrink-0 items-center justify-between gap-2">
          <p className="text-xs font-semibold text-orange">
            Exclusive · {events[0]?.name} + {events[1]?.name} · save ₹{BOTH_EVENTS_SAVE}
          </p>
          <button
            type="button"
            onClick={() => void onShare()}
            className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[10px] font-extrabold text-muted transition hover:text-ink"
          >
            Share
          </button>
        </div>
      )}

      <div className="grid shrink-0 grid-cols-2 gap-1.5">
        <QtyCard
          label="Single"
          price={singlePrice}
          qty={singleQty}
          onMinus={() => setSingleQty((q) => Math.max(0, q - 1))}
          onPlus={() => setSingleQty((q) => Math.min(10, q + 1))}
          tone="green"
        />
        <QtyCard
          label="Couple"
          price={couplePrice}
          qty={coupleQty}
          onMinus={() => setCoupleQty((q) => Math.max(0, q - 1))}
          onPlus={() => setCoupleQty((q) => Math.min(10, q + 1))}
          tone="pink"
        />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 px-4 pt-2 backdrop-blur-md pb-[max(0.65rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-md items-center gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-bold text-muted">
              {summaryBits.join(" · ") || "Pick tickets"}
            </p>
            <p className="text-base font-extrabold leading-none text-ink">{formatTicketPrice(total)}</p>
          </div>
          {canBuy ? (
            <Link
              href={`/checkout?ticket=${encodeURIComponent(checkoutTicket)}&qty=${singleQty + coupleQty}`}
              className="rounded-full bg-orange px-5 py-2.5 text-sm font-extrabold text-black"
            >
              {total <= 0 ? "Get free" : "Buy"}
            </Link>
          ) : (
            <span className="rounded-full bg-orange/40 px-5 py-2.5 text-sm font-extrabold text-black/50">
              {total <= 0 ? "Get free" : "Buy"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function QtyCard({
  label,
  price,
  qty,
  onMinus,
  onPlus,
  tone,
}: {
  label: string;
  price: number;
  qty: number;
  onMinus: () => void;
  onPlus: () => void;
  tone: "green" | "pink";
}) {
  const active = qty > 0;
  const ring = active
    ? tone === "green"
      ? "border-green/50 bg-green/10"
      : "border-pink/50 bg-pink/10"
    : "border-line bg-bg-2";

  return (
    <div className={`rounded-xl border px-2.5 py-2 ${ring}`}>
      <p className="text-[9px] font-extrabold tracking-wide text-muted uppercase">{label}</p>
      <p className="text-sm font-extrabold text-ink">{formatTicketPrice(price)}</p>
      <div className="mt-1.5 flex items-center justify-center rounded-full border border-line bg-bg">
        <button
          type="button"
          aria-label={`${label} decrease`}
          onClick={onMinus}
          disabled={qty <= 0}
          className="flex h-6 w-7 items-center justify-center text-sm font-bold disabled:opacity-30"
        >
          −
        </button>
        <span className="min-w-4 text-center text-xs font-extrabold tabular-nums">{qty}</span>
        <button
          type="button"
          aria-label={`${label} increase`}
          onClick={onPlus}
          disabled={qty >= 10}
          className="flex h-6 w-7 items-center justify-center text-sm font-bold disabled:opacity-30"
        >
          +
        </button>
      </div>
    </div>
  );
}

/** Cover = uploaded ticket photo only (no logo / fake art overlays). */
function EventSlide({ event }: { event: CatalogEvent }) {
  return (
    <>
      {event.flyerUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={event.flyerUrl}
          src={event.flyerUrl}
          alt={event.name}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0" style={{ background: event.flyerGradient }} />
      )}
    </>
  );
}

/** Both nights — floating flyer cards (not a flat split). */
function BundleSlide({ events }: { events: CatalogEvent[] }) {
  const a = events[0];
  const b = events[1];

  return (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(255,167,38,0.35),transparent_55%),radial-gradient(ellipse_at_80%_70%,rgba(236,64,122,0.3),transparent_50%),#0a0a0a]" />
      <div className="absolute inset-0 flex flex-col p-3 text-white">
        <div className="flex items-start justify-between">
          <Image
            src={brand.logoWhite}
            alt=""
            width={24}
            height={36}
            className="h-7 w-auto opacity-90"
          />
          <span className="rounded-full bg-cinema-yellow px-2 py-0.5 text-[9px] font-extrabold text-black">
            Exclusive
          </span>
        </div>
        <h2 className="font-display mt-3 text-2xl leading-none">Both nights</h2>
        <p className="mt-1 text-[11px] font-semibold text-white/70">
          Save ₹{BOTH_EVENTS_SAVE}
        </p>
        <div className="relative mt-auto mb-1 flex h-[52%] items-end justify-center">
          {a ? (
            <MiniFlyer
              event={a}
              className="absolute bottom-[6%] left-[8%] w-[40%] -rotate-6"
            />
          ) : null}
          {b ? (
            <MiniFlyer
              event={b}
              className="absolute right-[8%] bottom-[10%] w-[40%] rotate-6"
            />
          ) : null}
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
        <img
          key={event.flyerUrl}
          src={event.flyerUrl}
          alt={event.name}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="h-full w-full" style={{ background: event.flyerGradient }} />
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1.5">
        <p className="truncate text-[9px] font-extrabold text-white">{event.name}</p>
      </div>
    </div>
  );
}
