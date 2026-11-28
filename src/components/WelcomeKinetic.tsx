"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { brand } from "@/lib/brand";
import { GoogleMapsIcon, InstagramIcon } from "./BrandIcons";
import { CharacterLoop } from "./CharacterLoop";
import { ScrollReveal } from "./ScrollReveal";
import { SoftBorder } from "./SoftBorder";

const words = ["Welcome", "to", "Tribeca", "Cafe"];

export function WelcomeKinetic() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const logoY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const logoScale = useTransform(scrollYProgress, [0, 1], [1, 0.88]);
  const heroFade = useTransform(scrollYProgress, [0, 0.65], [1, 0.2]);

  return (
    <div className="relative">
      {/* 1 — Welcome character */}
      <section ref={heroRef} className="relative min-h-[100svh] overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_18%,rgba(236,64,122,0.16),transparent_55%),radial-gradient(ellipse_at_82%_72%,rgba(66,165,245,0.12),transparent_50%),radial-gradient(ellipse_at_12%_78%,rgba(124,179,66,0.1),transparent_45%)]" />
          <span className="dot-float absolute top-[16%] left-[10%] h-3 w-3 rounded-full bg-green" />
          <span
            className="dot-float absolute top-[24%] right-[14%] h-3.5 w-3.5 rounded-full bg-pink"
            style={{ animationDelay: "0.4s" }}
          />
          <span
            className="dot-float absolute right-[18%] bottom-[24%] h-4 w-4 rounded-full bg-orange"
            style={{ animationDelay: "1.1s" }}
          />
        </div>

        <motion.div
          style={{ opacity: heroFade }}
          className="relative z-10 mx-auto flex min-h-[100svh] max-w-lg flex-col items-center justify-center px-6 pb-16 pt-24 text-center"
        >
          <motion.div style={{ y: logoY, scale: logoScale }} className="mb-4">
            <Image
              src={brand.logoWhite}
              alt="Tribeca Cafe"
              width={120}
              height={180}
              priority
              className="mx-auto h-24 w-auto drop-shadow-[0_0_40px_rgba(236,64,122,0.25)] md:h-28"
            />
          </motion.div>

          <h1 className="font-display text-[clamp(2.4rem,10vw,3.6rem)] leading-[1.05] tracking-tight">
            {words.map((word, i) => (
              <motion.span
                key={word}
                initial={{ opacity: 0, y: 28, rotate: -3 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{
                  delay: 0.12 + i * 0.09,
                  duration: 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`mr-[0.28em] inline-block ${i >= 2 ? "kinetic-gradient-text" : "text-ink"}`}
              >
                {word}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.5 }}
            className="mt-4 max-w-sm text-base font-semibold text-muted"
          >
            “Hey — glad you’re here.”
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 w-full"
          >
            <SoftBorder accent="pink" className="mx-auto max-w-[320px]">
              <CharacterLoop mood="welcome" />
            </SoftBorder>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.15, duration: 0.55 }}
            className="mt-8 text-[11px] font-bold tracking-[0.28em] text-muted uppercase"
          >
            Scroll the story
          </motion.p>
        </motion.div>
      </section>

      {/* 2 — Cooking character */}
      <section className="relative overflow-hidden border-t border-line px-6 py-24 md:py-28">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(255,167,38,0.1),transparent_50%)]"
          aria-hidden
        />
        <div className="relative z-10 mx-auto max-w-lg">
          <ScrollReveal>
            <p className="text-center text-[11px] font-bold tracking-[0.28em] text-orange uppercase">
              Still cooking
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.08} className="mt-4 text-center">
            <h2 className="font-display text-[clamp(1.9rem,7vw,2.8rem)] leading-[1.15] tracking-tight text-ink">
              “We’re in the kitchen — the website is still simmering.”
            </h2>
            <p className="mt-4 text-sm font-semibold text-muted">
              More pages, nights, and surprises are on the stove. Come back soon for the full plate.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.14} className="mt-10">
            <SoftBorder accent="orange" className="mx-auto max-w-[320px]">
              <CharacterLoop mood="cooking" />
            </SoftBorder>
          </ScrollReveal>
          <ScrollReveal delay={0.18} className="mt-10 text-center">
            <p className="font-display text-xl tracking-tight text-ink md:text-2xl">
              “We want this to feel like a special place for everyone.”
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* 3 — Tickets character + Book now */}
      <section className="relative overflow-hidden border-t border-line px-6 py-24 md:py-28">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(124,179,66,0.14),transparent_50%),radial-gradient(ellipse_at_85%_75%,rgba(236,64,122,0.1),transparent_40%)]"
          aria-hidden
        />
        <div className="relative z-10 mx-auto max-w-lg">
          <ScrollReveal>
            <p className="text-center text-[11px] font-bold tracking-[0.28em] text-green uppercase">
              Nights are live
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.08} className="mt-4 text-center">
            <h2 className="font-display text-[clamp(1.9rem,7vw,2.8rem)] leading-[1.15] tracking-tight text-ink">
              “While the site cooks — the tickets are ready.”
            </h2>
            <p className="mt-4 text-sm font-semibold text-muted">
              Folk Night, Sundowner, or the full weekend. Grab yours before the room fills.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.12} className="mt-10">
            <SoftBorder accent="green" className="mx-auto max-w-[320px]">
              <CharacterLoop mood="tickets" />
            </SoftBorder>
          </ScrollReveal>

          <ScrollReveal delay={0.16} className="mt-10 flex flex-col items-center">
            <Link
              href="/tickets"
              className="soft-cta relative inline-flex items-center justify-center overflow-hidden rounded-full bg-green px-9 py-4 text-sm font-extrabold tracking-wide text-black shadow-[0_20px_50px_-24px_rgba(124,179,66,0.85)] transition hover:bg-orange"
            >
              <span className="soft-cta-ring soft-cta-ring-green absolute inset-0 rounded-full" aria-hidden />
              <span className="relative">Book now</span>
            </Link>
            <p className="mt-4 text-xs font-bold tracking-wide text-muted">
              From ₹299 · Weekend ₹499
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* 4 — IG + Google character */}
      <section className="relative overflow-hidden border-t border-line px-6 py-24 md:py-28">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(236,64,122,0.12),transparent_45%),radial-gradient(ellipse_at_20%_80%,rgba(66,165,245,0.1),transparent_40%)]"
          aria-hidden
        />
        <div className="relative z-10 mx-auto max-w-lg">
          <ScrollReveal>
            <p className="text-center text-[11px] font-bold tracking-[0.28em] text-blue uppercase">
              Meanwhile
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.08} className="mt-4 text-center">
            <h2 className="font-display text-[clamp(1.9rem,7vw,2.8rem)] leading-[1.15] tracking-tight text-ink">
              “Until then — follow along & find the table.”
            </h2>
          </ScrollReveal>

          <ScrollReveal delay={0.12} className="mt-10">
            <SoftBorder accent="blue" className="mx-auto max-w-[320px]">
              <CharacterLoop mood="social" />
            </SoftBorder>
          </ScrollReveal>

          <ScrollReveal delay={0.16} className="mt-10 space-y-3">
            <a
              href={brand.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="soft-cta group relative flex items-center gap-4 overflow-hidden rounded-full border border-line bg-bg-2/80 px-5 py-4 transition hover:border-pink"
            >
              <span className="soft-cta-ring absolute inset-0 rounded-full" aria-hidden />
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pink text-white">
                <InstagramIcon className="h-5 w-5" />
              </span>
              <span className="text-left">
                <span className="block text-sm font-extrabold text-ink">Follow on Instagram</span>
                <span className="block text-xs font-semibold text-muted">{brand.instagramHandle}</span>
              </span>
              <span className="ml-auto text-muted transition group-hover:text-pink" aria-hidden>
                →
              </span>
            </a>

            <a
              href={brand.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="soft-cta group relative flex items-center gap-4 overflow-hidden rounded-full border border-line bg-bg-2/80 px-5 py-4 transition hover:border-blue"
            >
              <span className="soft-cta-ring soft-cta-ring-blue absolute inset-0 rounded-full" aria-hidden />
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white">
                <GoogleMapsIcon className="h-6 w-6" />
              </span>
              <span className="text-left">
                <span className="block text-sm font-extrabold text-ink">Find us on Google</span>
                <span className="block text-xs font-semibold text-muted">Kompally · Ruby Block</span>
              </span>
              <span className="ml-auto text-muted transition group-hover:text-blue" aria-hidden>
                →
              </span>
            </a>
          </ScrollReveal>

          <ScrollReveal delay={0.2} className="mt-12 text-center">
            <p className="text-[11px] font-bold tracking-[0.28em] text-green uppercase">
              ESTD 2025 · Kompally
            </p>
            <p className="font-display mt-3 text-xl tracking-tight text-ink">Food · Music · Nights</p>
            <a
              href={brand.phoneTel}
              className="mt-4 inline-block text-sm font-bold tracking-wide text-muted transition hover:text-green"
            >
              Call {brand.phoneDisplay}
            </a>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
