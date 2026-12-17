"use client";

import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { brand } from "@/lib/brand";
import { CHRISTMAS } from "@/lib/season";
import { GoogleMapsIcon, InstagramIcon } from "./BrandIcons";
import { ChristmasRibbon } from "./ChristmasDecor";
import {
  brandWhatsappParty,
  defaultSiteContent,
  type SiteContent,
} from "@/lib/site-content";

const HomeShowtimes = dynamic(
  () => import("./HomeShowtimes").then((m) => m.HomeShowtimes),
  {
    ssr: false,
    loading: () => <div className="h-64 bg-black" aria-hidden />,
  },
);

const GalleryMarquee = dynamic(
  () => import("./GalleryMarquee").then((m) => m.GalleryMarquee),
  {
    ssr: false,
    loading: () => <div className="h-48 bg-black" aria-hidden />,
  },
);

export function CinematicHome({ initialContent }: { initialContent?: SiteContent }) {
  const [content, setContent] = useState<SiteContent>(
    initialContent || defaultSiteContent(),
  );
  /** Start muted so autoplay always works; user can unmute. */
  const [muted, setMuted] = useState(true);
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const coverUrl = content.coverUrl?.trim() || "";
  const coverIsVideo =
    Boolean(coverUrl) &&
    (content.coverType === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(coverUrl));

  useEffect(() => {
    let cancelled = false;
    const ac = new AbortController();
    void (async () => {
      try {
        const res = await fetch("/api/site-content", {
          cache: "no-store",
          signal: ac.signal,
        });
        const data = await res.json();
        if (!cancelled && data.content) {
          const next = data.content as SiteContent;
          setContent({
            ...next,
            gallery: (next.gallery || []).map((g) => ({ ...g, title: "" })),
          });
        }
      } catch {
        /* keep SSR / defaults */
      }
    })();
    return () => {
      cancelled = true;
      ac.abort();
    };
  }, []);

  useEffect(() => {
    setMuted(true);
  }, [coverUrl]);

  useEffect(() => {
    const el = videoRef.current;
    if (!coverIsVideo || !el) return;
    el.muted = muted;
    void el.play().catch(() => {
      if (!muted) {
        el.muted = true;
        setMuted(true);
        void el.play().catch(() => {});
      }
    });
  }, [coverIsVideo, coverUrl, muted]);

  function toggleMute() {
    const el = videoRef.current;
    const next = !muted;
    setMuted(next);
    if (el) {
      el.muted = next;
      void el.play().catch(() => {});
    }
  }

  const waParty = brandWhatsappParty();
  const titleParts = content.heroTitle.split(/tribeca/i);
  const hasTribeca = /tribeca/i.test(content.heroTitle);

  return (
    <div className="bg-black text-ink">
      <section
        ref={heroRef}
        className="relative bg-black px-0 pb-3 md:pb-4"
      >
        <div className="relative overflow-hidden rounded-b-[2rem] shadow-[0_24px_48px_-12px_rgba(255,167,38,0.28),0_12px_32px_-8px_rgba(236,64,122,0.22),0_8px_20px_-6px_rgba(0,0,0,0.65)] md:rounded-b-[2.75rem]">
          <motion.div
            style={{ y: heroY }}
            className="relative flex min-h-[62svh] flex-col items-center justify-center bg-black md:min-h-[70svh]"
          >
            <div className="absolute inset-0 bg-black">
              {coverIsVideo ? (
                <video
                  key={coverUrl}
                  ref={videoRef}
                  src={coverUrl}
                  className="h-full w-full scale-105 object-cover"
                  muted={muted}
                  autoPlay
                  loop
                  playsInline
                  preload="auto"
                  aria-label="Tribeca Cafe cover video"
                />
              ) : coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={coverUrl}
                  src={coverUrl}
                  alt=""
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full scale-105 object-cover"
                />
              ) : null}
              <div className="absolute inset-0 bg-black/15" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
              {CHRISTMAS ? (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,rgba(226,55,68,0.32),transparent_52%),radial-gradient(ellipse_at_100%_100%,rgba(63,191,114,0.28),transparent_55%)]"
                />
              ) : null}
            </div>

            {coverIsVideo ? (
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute cover video" : "Mute cover video"}
                className="absolute right-4 bottom-5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/75 md:right-6 md:bottom-7"
              >
                {muted ? <MuteIcon /> : <UnmuteIcon />}
              </button>
            ) : null}

            <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center px-5 pt-24 pb-14 text-center">
              {CHRISTMAS ? (
                <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/40 px-3.5 py-1.5 text-[11px] font-extrabold tracking-[0.22em] text-white uppercase backdrop-blur-sm">
                  <span className="text-red" aria-hidden>
                    ✦
                  </span>
                  Merry Christmas
                  <span className="text-green" aria-hidden>
                    ✦
                  </span>
                </p>
              ) : null}
              <h1 className="text-[clamp(2.1rem,7.5vw,3.6rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-white">
                {hasTribeca ? (
                  <>
                    {titleParts[0]}
                    <span className="font-display italic font-normal">Tribeca</span>
                    {titleParts.slice(1).join("Tribeca")}
                  </>
                ) : (
                  content.heroTitle
                )}
              </h1>
              {content.heroSubtitle ? (
                <p className="mt-2 text-sm font-semibold text-white/55">
                  {content.heroSubtitle}
                </p>
              ) : null}
            </div>
          </motion.div>
        </div>
      </section>

      {CHRISTMAS ? <ChristmasRibbon /> : null}

      <section id="timing" className="border-b border-white/10 bg-bg-2 px-5 py-6 md:px-8 md:py-7">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-start gap-x-4 gap-y-1">
            <p className="pt-1.5 text-[10px] font-extrabold tracking-[0.2em] text-green uppercase">
              Timing
            </p>
            <div>
              <p className="text-xl font-extrabold tracking-tight text-white md:text-2xl">
                {content.hoursOpen}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-white/50">
                {content.hoursLabel}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-orange/25 bg-orange/10 px-3.5 py-3">
              <p className="text-[10px] font-bold text-orange uppercase">
                {content.breakfastLabel}
              </p>
              <p className="mt-0.5 text-sm font-extrabold text-white">
                {content.breakfastHours}
              </p>
            </div>
            <div className="rounded-2xl border border-blue/25 bg-blue/10 px-3.5 py-3">
              <p className="text-[10px] font-bold text-blue uppercase">
                {content.studentsLabel}
              </p>
              <p className="mt-0.5 text-sm font-extrabold text-white">
                {content.studentsOffer}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={waParty}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-orange px-4 py-2 text-[11px] font-extrabold text-black transition hover:bg-cinema-yellow"
            >
              Banquet / party
            </a>
            <Link
              href="/visit"
              className="rounded-full border border-white/15 px-4 py-2 text-[11px] font-extrabold text-white/70 transition hover:text-white"
            >
              Full visit guide
            </Link>
          </div>
        </div>
      </section>

      <HomeShowtimes />

      <GalleryMarquee items={content.gallery} />

      <section className="border-t border-white/10 bg-black px-5 py-8 md:px-8 md:py-10">
        <div className="mx-auto grid max-w-6xl gap-3 sm:grid-cols-2">
          <a
            id="instagram"
            href={brand.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-pink/25 bg-pink/10 px-4 py-3.5 transition hover:border-pink/50"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink text-white">
              <InstagramIcon className="h-4 w-4" />
            </span>
            <span className="min-w-0 text-left">
              <span className="block text-[10px] font-extrabold tracking-[0.16em] text-pink uppercase">
                Instagram
              </span>
              <span className="mt-0.5 block truncate text-sm font-extrabold text-white">
                {brand.instagramHandle}
              </span>
            </span>
          </a>

          <a
            id="maps"
            href={brand.googleProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-blue/25 bg-blue/10 px-4 py-3.5 transition hover:border-blue/50"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue text-black">
              <GoogleMapsIcon className="h-4 w-4" />
            </span>
            <span className="min-w-0 text-left">
              <span className="block text-[10px] font-extrabold tracking-[0.16em] text-blue uppercase">
                Google profile
              </span>
              <span className="mt-0.5 block truncate text-sm font-extrabold text-white">
                {brand.shortPlace}
              </span>
            </span>
          </a>
        </div>
      </section>
    </div>
  );
}

function MuteIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      <path d="m23 9-6 6M17 9l6 6" />
    </svg>
  );
}

function UnmuteIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  );
}
