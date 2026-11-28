"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useRef } from "react";
import { brand } from "@/lib/brand";
import { GoogleMapsIcon, InstagramIcon } from "./BrandIcons";
import { HelloBuddy } from "./HelloBuddy";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Short flowing homepage — hello loop + light upward text drift.
 * Minimal scroll distance (not a long pinned scrub).
 */
export function ScrollExperience() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".flow-up").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 36, opacity: 0.35 },
            {
              y: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 90%",
                end: "top 55%",
                scrub: 0.4,
              },
            },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-x-clip bg-bg px-5 pb-10 pt-24 md:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_10%,rgba(236,64,122,0.22),transparent_50%)]" />

      {/* Hero — short, one viewport-ish */}
      <div className="relative mx-auto flex min-h-[78svh] max-w-lg flex-col items-center justify-center text-center">
        <HelloBuddy />
        <h1 className="font-display mt-4 text-[clamp(2.6rem,11vw,3.8rem)] leading-[1.02] tracking-tight text-ink">
          Welcome to
          <br />
          <span className="kinetic-gradient-text">Tribeca</span>
        </h1>
        <p className="font-display mt-3 text-xl text-ink/85 md:text-2xl">Glad you’re here.</p>
        <p className="mt-6 text-[11px] font-bold tracking-[0.28em] text-muted uppercase">
          Scroll a little
        </p>
      </div>

      {/* Short flowing blocks — text rises as you scroll */}
      <div className="relative mx-auto mt-6 max-w-lg space-y-16 pb-8">
        <div className="flow-up text-center">
          <p className="text-[11px] font-bold tracking-[0.28em] text-orange uppercase">In progress</p>
          <h2 className="font-display mt-3 text-[clamp(1.8rem,7vw,2.6rem)] leading-snug tracking-tight text-ink">
            The site is still <span className="kinetic-gradient-text">cooking</span>
          </h2>
          <p className="mt-3 text-sm font-semibold text-muted">
            Something warmer is on the stove. Food, music, nights.
          </p>
        </div>

        <div className="flow-up text-center">
          <p className="text-[11px] font-bold tracking-[0.28em] text-green uppercase">Nights</p>
          <h2 className="font-display mt-3 text-[clamp(1.8rem,7vw,2.6rem)] leading-snug tracking-tight text-ink">
            Tickets ready — pay at the venue
          </h2>
          <p className="mt-3 text-sm font-semibold text-muted">
            Folk Night · Sundowner · Weekend. We keep your number for follow-up.
          </p>
          <Link
            href="/tickets"
            className="mt-6 inline-flex rounded-full bg-green px-7 py-3.5 text-sm font-extrabold text-black transition hover:bg-orange"
          >
            Book now · pay at venue
          </Link>
        </div>

        <div className="flow-up text-center">
          <p className="text-[11px] font-bold tracking-[0.28em] text-blue uppercase">Meanwhile</p>
          <h2 className="font-display mt-3 text-[clamp(1.8rem,7vw,2.6rem)] leading-snug tracking-tight text-ink">
            Follow along & find us
          </h2>
          <div className="mx-auto mt-6 flex max-w-sm flex-col gap-2.5 text-left">
            <a
              href={brand.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-full border border-line bg-bg-2/80 px-4 py-3.5 transition hover:border-pink"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-pink text-white">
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
              href={brand.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-full border border-line bg-bg-2/80 px-4 py-3.5 transition hover:border-blue"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
                <GoogleMapsIcon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-extrabold text-ink">Find us on Google</span>
                <span className="block text-[11px] font-semibold text-muted">
                  Kompally · Ruby Block
                </span>
              </span>
            </a>
          </div>
          <a
            href={brand.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-block text-sm font-extrabold text-green"
          >
            WhatsApp {brand.phoneDisplay} →
          </a>
        </div>
      </div>
    </section>
  );
}
