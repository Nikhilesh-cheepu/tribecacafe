"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { brand } from "@/lib/brand";
import { HomeFlyers } from "./HomeFlyers";
import { ScrollReveal } from "./ScrollReveal";

const gallery = [
  {
    src: "/media/gallery-1.jpg",
    title: "MORNING POUR",
    meta: "Breakfast · 8–11 AM",
  },
  {
    src: "/media/gallery-2.jpg",
    title: "AFTER DARK",
    meta: "Kompally · Late tables",
  },
  {
    src: "/media/gallery-3.jpg",
    title: "WEEKEND LIVE",
    meta: "Music every weekend",
  },
  {
    src: "/media/gallery-4.jpg",
    title: "BANQUET NIGHT",
    meta: "Private parties · Groups",
  },
] as const;

export function CinematicHome() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35]);

  const waParty = `${brand.whatsappUrl}?text=${encodeURIComponent(
    "Hi Tribeca — I’d like to book a banquet / private party table.",
  )}`;

  return (
    <div className="bg-bg text-ink">
      {/* —— HERO —— */}
      <section
        ref={heroRef}
        className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden"
      >
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="absolute inset-0">
          <video
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            poster="/media/gallery-2.jpg"
            aria-hidden
          >
            <source src="/media/hero-loop.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/25" />
          <div className="cinema-grain pointer-events-none absolute inset-0" aria-hidden />
        </motion.div>

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-16 pt-28 md:flex-row md:items-end md:justify-between md:px-8 md:pb-20">
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="text-[11px] font-bold tracking-[0.35em] text-white/75 uppercase"
            >
              Kompally presents
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="font-cinema mt-3 text-[clamp(4.2rem,16vw,9.5rem)] leading-[0.88] tracking-[0.02em] text-cinema-yellow"
            >
              TRIBECA
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22, duration: 0.55 }}
              className="mt-4 max-w-md text-base font-semibold leading-relaxed text-white/85 md:text-lg"
            >
              Cafe by day. Stage by night. Open daily till midnight.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.34, duration: 0.5 }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/tickets"
                className="inline-flex border border-white px-6 py-3 text-xs font-extrabold tracking-[0.18em] text-white uppercase transition hover:bg-white hover:text-black"
              >
                Get Tickets
              </Link>
              <a
                href="#about"
                className="inline-flex px-3 py-3 text-xs font-bold tracking-[0.16em] text-white/70 uppercase transition hover:text-cinema-yellow"
              >
                Scroll
              </a>
            </motion.div>
          </div>

          <motion.aside
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="max-w-[16rem] md:pb-3"
          >
            <p className="font-cinema text-lg leading-snug tracking-wide text-cinema-yellow md:text-xl">
              “Where the city slows down for coffee, music, and long tables.”
            </p>
            <p className="mt-3 text-[11px] font-semibold tracking-wide text-white/55">
              Regulars · {brand.shortPlace}
            </p>
          </motion.aside>
        </div>
      </section>

      {/* —— ABOUT / SYNOPSIS —— */}
      <section id="about" className="relative border-t border-white/10 bg-black px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.05fr_0.95fr] md:gap-16 md:items-start">
          <ScrollReveal>
            <p className="font-cinema text-sm tracking-[0.28em] text-white/45">ABOUT</p>
            <h2 className="font-cinema mt-4 text-[clamp(2.4rem,7vw,4.4rem)] leading-[0.95] tracking-wide text-white">
              TABLES, TUNES,
              <br />
              AND LATE NIGHTS.
              <span className="mt-3 block h-[3px] w-24 bg-cinema-yellow" />
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <p className="text-sm font-semibold leading-7 text-white/70 md:text-base md:leading-8">
              Tribeca Cafe is Kompally’s all-day hangout — breakfast from 8 to 11, plates through
              the evening, and the room open until midnight. Weekends bring live music. Students
              with a valid ID get 10% off. We also host parties and banquet tables when you need
              the room to yourself.
            </p>
            <p className="mt-5 text-sm font-semibold leading-7 text-white/55 md:leading-8">
              {brand.address}. Call {brand.phoneDisplay} or find us on Instagram{" "}
              {brand.instagramHandle}.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/visit"
                className="inline-flex border border-white/30 px-5 py-2.5 text-[11px] font-extrabold tracking-[0.16em] text-white uppercase transition hover:border-cinema-yellow hover:text-cinema-yellow"
              >
                Visit guide
              </Link>
              <a
                href={brand.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex px-2 py-2.5 text-[11px] font-bold tracking-[0.14em] text-white/55 uppercase transition hover:text-white"
              >
                Directions →
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* —— GALLERY —— */}
      <section id="gallery" className="relative bg-black pb-8 pt-4 md:pb-12">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <ScrollReveal>
            <p className="font-cinema text-sm tracking-[0.28em] text-white/45">GALLERY</p>
            <h2 className="font-cinema mt-2 text-[clamp(1.8rem,5vw,3rem)] tracking-wide text-white">
              SCENES FROM THE ROOM
            </h2>
          </ScrollReveal>
        </div>

        <div className="mt-8 flex gap-3 overflow-x-auto px-5 pb-4 md:gap-5 md:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {gallery.map((shot, i) => (
            <ScrollReveal
              key={shot.title}
              delay={0.05 * i}
              viewport={{ once: true, amount: 0.35 }}
              className={`relative shrink-0 overflow-hidden ${
                i === 1 ? "w-[78vw] max-w-[520px] md:w-[42vw]" : "w-[62vw] max-w-[380px] md:w-[28vw]"
              } aspect-[4/5]`}
            >
              <Image
                src={shot.src}
                alt={shot.title}
                fill
                sizes="(max-width:768px) 75vw, 40vw"
                className="object-cover transition duration-700 hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                <p className="font-cinema text-xl tracking-wide text-white md:text-2xl">{shot.title}</p>
                <p className="mt-1 text-[11px] font-semibold tracking-wide text-white/60">{shot.meta}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* —— TICKETS —— */}
      <section id="tickets" className="relative border-t border-white/10 bg-black pt-10">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <ScrollReveal>
            <p className="font-cinema text-sm tracking-[0.28em] text-cinema-yellow">TICKETS</p>
            <h2 className="font-cinema mt-2 text-[clamp(2rem,6vw,3.6rem)] leading-[0.95] tracking-wide text-white">
              NEXT UP ON THE FLOOR
            </h2>
            <p className="mt-3 max-w-lg text-sm font-semibold text-white/60">
              Swipe the flyer. Book online. Show the QR at the door.
            </p>
          </ScrollReveal>
        </div>
        <div className="cinema-tickets mt-2">
          <HomeFlyers embedded />
        </div>
      </section>

      {/* —— BANQUET —— */}
      <section className="relative border-t border-white/10 bg-black px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <ScrollReveal>
            <p className="font-cinema text-sm tracking-[0.28em] text-white/45">PRIVATE</p>
            <h2 className="font-cinema mt-3 text-[clamp(2.2rem,6vw,3.8rem)] leading-[0.95] tracking-wide text-white">
              BANQUET TABLE.
              <br />
              YOUR NIGHT.
            </h2>
            <p className="mt-4 max-w-md text-sm font-semibold leading-7 text-white/60">
              Birthdays, celebrations, private parties — we set the table and keep the room
              yours. Tell us the date; we’ll handle the rest.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.08} className="flex flex-wrap gap-3">
            <a
              href={waParty}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex bg-cinema-yellow px-6 py-3 text-[11px] font-extrabold tracking-[0.16em] text-black uppercase transition hover:bg-white"
            >
              Book on WhatsApp
            </a>
            <Link
              href="/visit#banquet"
              className="inline-flex border border-white/30 px-6 py-3 text-[11px] font-extrabold tracking-[0.16em] text-white uppercase transition hover:border-white"
            >
              Details
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
