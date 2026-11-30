"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { GoogleMapsIcon, InstagramIcon } from "./BrandIcons";
import { HomeFlyers } from "./HomeFlyers";
import { BuddyChef, BuddySocial, BuddyWelcome } from "./SectionBuddies";
import { ScrollReveal } from "./ScrollReveal";

/** One background. Brand-first hero; facts live on /visit for SEO. */
export function WelcomeKinetic() {
  const waParty = `${brand.whatsappUrl}?text=${encodeURIComponent(
    "Hi Tribeca — I’d like to book a banquet / private party table.",
  )}`;

  return (
    <div className="relative bg-bg">
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_18%,rgba(236,64,122,0.16),transparent_55%),radial-gradient(ellipse_at_82%_72%,rgba(66,165,245,0.12),transparent_50%),radial-gradient(ellipse_at_12%_78%,rgba(124,179,66,0.1),transparent_45%)]" />
        <span className="dot-float absolute top-[16%] left-[10%] h-3 w-3 rounded-full bg-green" />
        <span
          className="dot-float absolute top-[24%] right-[14%] h-3.5 w-3.5 rounded-full bg-pink"
          style={{ animationDelay: "0.4s" }}
        />
        <span
          className="dot-float absolute right-[18%] bottom-[28%] h-4 w-4 rounded-full bg-orange"
          style={{ animationDelay: "1.1s" }}
        />
      </div>

      {/* 1 — Welcome */}
      <section className="relative z-10 mx-auto flex min-h-[72svh] max-w-lg flex-col items-center justify-center px-5 pt-24 pb-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <BuddyWelcome />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.5 }}
          className="font-display mt-2 text-[clamp(2.2rem,9vw,3.2rem)] leading-[1.08] tracking-tight text-ink"
        >
          Hi, welcome to{" "}
          <span className="kinetic-gradient-text">Tribeca Cafe</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.45 }}
          className="mt-3 max-w-[18rem] text-sm font-semibold leading-snug text-muted"
        >
          {brand.shortPlace} · {brand.hours.label}
        </motion.p>
      </section>

      {/* 2 — At a glance (links to full SEO visit page) */}
      <section className="relative z-10 mx-auto max-w-lg px-5 py-7 text-center">
        <ScrollReveal>
          <BuddyChef />
        </ScrollReveal>
        <ScrollReveal delay={0.06} className="mt-1.5">
          <h2 className="font-display text-[clamp(1.55rem,6vw,2.15rem)] leading-[1.15] tracking-tight text-ink">
            Breakfast, music, parties.
          </h2>
          <p className="mt-2 text-sm font-semibold leading-snug text-muted">
            {brand.breakfast.label}. {brand.liveMusic}. Student ID · 10% off.
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.1} className="mt-4">
          <Link
            href="/visit"
            className="inline-flex rounded-full border border-line px-5 py-2.5 text-sm font-extrabold text-ink transition hover:border-green hover:text-green"
          >
            Full visit guide
          </Link>
        </ScrollReveal>
      </section>

      {/* 3 — Ticket flyer preview → /tickets */}
      <HomeFlyers />

      {/* 4 — Banquet / private party */}
      <section className="relative z-10 mx-auto max-w-lg px-5 py-7 text-center">
        <ScrollReveal>
          <p className="text-[10px] font-extrabold tracking-[0.24em] text-orange uppercase">
            Private
          </p>
          <h2 className="font-display mt-2 text-[clamp(1.55rem,6vw,2.15rem)] leading-[1.15] tracking-tight text-ink">
            Banquet table & private party
          </h2>
          <p className="mt-2 text-sm font-semibold leading-snug text-muted">
            We undertake parties. Reserve banquet seating for your group.
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.08} className="mt-4 flex flex-wrap justify-center gap-2">
          <a
            href={waParty}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex rounded-full bg-orange px-5 py-2.5 text-sm font-extrabold text-black transition hover:bg-pink hover:text-white"
          >
            Book on WhatsApp
          </a>
          <Link
            href="/visit#banquet"
            className="inline-flex rounded-full border border-line px-5 py-2.5 text-sm font-extrabold text-muted transition hover:text-ink"
          >
            Details
          </Link>
        </ScrollReveal>
      </section>

      {/* 5 — Social */}
      <section className="relative z-10 mx-auto max-w-lg px-5 pt-7 pb-10 text-center">
        <ScrollReveal>
          <BuddySocial />
        </ScrollReveal>
        <ScrollReveal delay={0.06} className="mt-1.5">
          <h2 className="font-display text-[clamp(1.55rem,6vw,2.15rem)] leading-[1.15] tracking-tight text-ink">
            Follow along & find the table.
          </h2>
        </ScrollReveal>
        <ScrollReveal delay={0.1} className="mt-4 space-y-2 text-left">
          <a
            href={brand.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-full border border-line bg-bg-2/70 px-4 py-2.5 transition hover:border-pink"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pink text-white">
              <InstagramIcon className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-sm font-extrabold text-ink">Instagram</span>
              <span className="block text-[11px] font-semibold text-muted">
                {brand.instagramHandle}
              </span>
            </span>
          </a>
          <a
            href={brand.googleProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-full border border-line bg-bg-2/70 px-4 py-2.5 transition hover:border-blue"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white">
              <GoogleMapsIcon className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-sm font-extrabold text-ink">Google profile</span>
              <span className="block text-[11px] font-semibold text-muted">Kompally</span>
            </span>
          </a>
        </ScrollReveal>
      </section>
    </div>
  );
}
