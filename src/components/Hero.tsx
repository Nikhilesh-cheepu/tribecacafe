"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";
import { CafeCreatures } from "./CafeCreatures";
import { LiquidField } from "./LiquidField";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const titleScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden">
      <LiquidField />
      <CafeCreatures />

      {/* Flyer / video plane — full bleed */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#1a1410_0%,#080706_70%)]" />
        <video
          className="h-full w-full object-cover opacity-35 mix-blend-luminosity"
          autoPlay
          muted
          loop
          playsInline
          poster="/flyer-poster.svg"
        >
          {/* Drop your event reel at /public/hero.mp4 */}
          <source src="/hero.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#080706cc_0%,transparent_35%,#080706f0_100%)]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-5 pb-16 pt-28 md:px-8 md:pb-20">
        <motion.div style={{ y: titleY, scale: titleScale }} className="max-w-4xl origin-bottom-left">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.7 }}
            className="mb-5 text-xs tracking-[0.35em] text-brass uppercase"
          >
            5–6 December · Bengaluru
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="font-display kinetic-title text-[clamp(3.4rem,14vw,9.5rem)] text-ink"
          >
            TRIBEC
            <span className="text-brass">A</span>
            <br />
            CAFE
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.7 }}
            className="mt-6 max-w-md text-base leading-relaxed text-muted md:text-lg"
          >
            Folk Night meets Sundowner. Liquid nights, loud cups, tickets from ₹299.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.7 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Link
              href="/#tickets"
              className="inline-flex items-center rounded-full bg-brass px-7 py-3.5 text-sm font-medium tracking-wide text-bg transition hover:bg-brass-hot"
            >
              Get tickets
            </Link>
            <span className="text-xs tracking-[0.2em] text-muted uppercase">₹299 · weekend ₹499</span>
          </motion.div>
        </motion.div>

        <div className="absolute right-6 bottom-24 hidden md:block">
          <span className="scroll-hint">Scroll</span>
        </div>
      </div>
    </section>
  );
}
