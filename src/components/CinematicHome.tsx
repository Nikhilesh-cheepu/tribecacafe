"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";
import { brand } from "@/lib/brand";
import { GoogleMapsIcon, InstagramIcon } from "./BrandIcons";
import { GalleryMarquee } from "./GalleryMarquee";
import { HomeShowtimes } from "./HomeShowtimes";

export function CinematicHome() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  const waParty = `${brand.whatsappUrl}?text=${encodeURIComponent(
    "Hi Tribeca — I’d like to book a banquet / private party table.",
  )}`;

  return (
    <div className="bg-black text-ink">
      {/* HERO */}
      <section
        ref={heroRef}
        className="relative flex min-h-[62svh] flex-col items-center justify-center overflow-hidden md:min-h-[70svh]"
      >
        <motion.div style={{ y: heroY }} className="absolute inset-0">
          <video
            className="h-full w-full scale-105 object-cover"
            autoPlay
            muted
            loop
            playsInline
            poster="/media/gallery-2.jpg"
            aria-hidden
          >
            <source src="/media/hero-loop.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/50" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black" />
        </motion.div>

        <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center px-5 pt-24 pb-12 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="text-[clamp(2.1rem,7.5vw,3.6rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-white"
          >
            Welcome to{" "}
            <span className="font-display italic font-normal">Tribeca</span> Cafe
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.4 }}
            className="mt-2 text-sm font-semibold text-white/55"
          >
            Kompally
          </motion.p>
        </div>
      </section>

      {/* TIMING — compact */}
      <section id="timing" className="border-y border-white/10 bg-bg-2 px-5 py-7 md:px-8 md:py-8">
        <div className="mx-auto max-w-6xl">
          <p className="text-[10px] font-extrabold tracking-[0.2em] text-green uppercase">Timing</p>

          <div className="mt-3 rounded-2xl border border-green/25 bg-green/10 px-4 py-3">
            <p className="text-[10px] font-bold text-green uppercase">Open daily</p>
            <p className="mt-0.5 text-base font-extrabold text-white">8 AM – 11:30 PM</p>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-orange/25 bg-orange/10 px-3.5 py-3">
              <p className="text-[10px] font-bold text-orange uppercase">Breakfast</p>
              <p className="mt-0.5 text-sm font-extrabold text-white">8 AM – 11 AM</p>
            </div>
            <div className="rounded-2xl border border-blue/25 bg-blue/10 px-3.5 py-3">
              <p className="text-[10px] font-bold text-blue uppercase">Students</p>
              <p className="mt-0.5 text-sm font-extrabold text-white">10% off</p>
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

      {/* EVENTS */}
      <HomeShowtimes />

      {/* GALLERY */}
      <GalleryMarquee />

      {/* Instagram + Maps — compact side by side */}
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
            href={brand.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-blue/25 bg-blue/10 px-4 py-3.5 transition hover:border-blue/50"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue text-black">
              <GoogleMapsIcon className="h-4 w-4" />
            </span>
            <span className="min-w-0 text-left">
              <span className="block text-[10px] font-extrabold tracking-[0.16em] text-blue uppercase">
                Google Maps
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
