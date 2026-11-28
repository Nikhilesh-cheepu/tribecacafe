"use client";

import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";
import { brand } from "@/lib/brand";
import { CafeGuide } from "./CafeGuide";
import { GoogleMapsIcon, InstagramIcon } from "./BrandIcons";

export function WelcomeKinetic() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 70, damping: 20, mass: 0.4 });

  // Big welcome text stays while character is at top; fades as dive starts
  const helloOpacity = useTransform(progress, [0, 0.1, 0.18], [1, 1, 0]);
  const helloY = useTransform(progress, [0, 0.18], [0, 30]);

  // Text only after character has flown down and settled
  const cookOpacity = useTransform(progress, [0.42, 0.48, 0.58, 0.64], [0, 1, 1, 0]);
  const ticketOpacity = useTransform(progress, [0.62, 0.68, 0.78, 0.84], [0, 1, 1, 0]);
  const followOpacity = useTransform(progress, [0.82, 0.88, 1], [0, 1, 1]);

  const cookY = useTransform(progress, [0.42, 0.5], [28, 0]);
  const ticketY = useTransform(progress, [0.62, 0.7], [28, 0]);
  const followY = useTransform(progress, [0.82, 0.9], [28, 0]);

  const bgHello = useTransform(progress, [0, 0.14, 0.28], [1, 1, 0]);
  const bgCook = useTransform(progress, [0.35, 0.45, 0.58, 0.66], [0, 1, 1, 0]);
  const bgTickets = useTransform(progress, [0.6, 0.68, 0.78, 0.86], [0, 1, 1, 0]);
  const bgFollow = useTransform(progress, [0.8, 0.88, 1], [0, 1, 1]);

  const hintOpacity = useTransform(progress, [0, 0.08, 0.14], [1, 1, 0]);

  const d0 = useTransform(progress, [0, 0.12, 0.25], [1, 1, 0.3]);
  const d1 = useTransform(progress, [0.4, 0.5, 0.6], [0.3, 1, 0.3]);
  const d2 = useTransform(progress, [0.6, 0.7, 0.8], [0.3, 1, 0.3]);
  const d3 = useTransform(progress, [0.8, 0.9, 1], [0.3, 1, 1]);

  return (
    <div ref={trackRef} className="relative h-[280svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <motion.div
            style={{ opacity: bgHello }}
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_12%,rgba(236,64,122,0.34),transparent_50%),linear-gradient(180deg,#000_0%,#160810_100%)]"
          />
          <motion.div
            style={{ opacity: bgCook }}
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,rgba(255,167,38,0.32),transparent_50%),linear-gradient(180deg,#000_0%,#1a1006_100%)]"
          />
          <motion.div
            style={{ opacity: bgTickets }}
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,rgba(124,179,66,0.3),transparent_50%),linear-gradient(180deg,#000_0%,#07140a_100%)]"
          />
          <motion.div
            style={{ opacity: bgFollow }}
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,rgba(66,165,245,0.3),transparent_50%),linear-gradient(180deg,#000_0%,#07101a_100%)]"
          />
        </div>

        <div className="relative z-10 h-full px-5 pt-20 pb-6 md:px-8">
          {/* Character anchored from TOP of content area */}
          <div className="absolute inset-x-0 top-16 flex justify-center md:top-20">
            <CafeGuide progress={scrollYProgress} />
          </div>

          {/* Welcome copy — bottom half while character waves at top */}
          <motion.div
            style={{ opacity: helloOpacity, y: helloY }}
            className="absolute inset-x-0 top-[48%] z-20 px-4 text-center md:top-[52%]"
          >
            <h1 className="font-display text-[clamp(2.8rem,12vw,4.8rem)] leading-[0.95] tracking-tight text-ink">
              Welcome to
              <br />
              <span className="kinetic-gradient-text">Tribeca</span>
            </h1>
            <p className="font-display mt-4 text-[clamp(1.4rem,5vw,2rem)] tracking-tight text-ink/90">
              Glad you’re here.
            </p>
          </motion.div>

          {/* Story copy — only after dive lands */}
          <div className="absolute inset-x-0 bottom-[11%] z-20 mx-auto w-full max-w-md px-4">
            <motion.div
              style={{ opacity: cookOpacity, y: cookY }}
              className="absolute inset-x-0 bottom-0 text-center"
            >
              <p className="font-display text-[clamp(1.55rem,6vw,2.2rem)] leading-snug tracking-tight text-ink">
                “The site is still <span className="kinetic-gradient-text">cooking</span>.”
              </p>
              <p className="mt-2 text-sm font-semibold text-muted">Something warmer is on the stove.</p>
            </motion.div>

            <motion.div
              style={{ opacity: ticketOpacity, y: ticketY }}
              className="pointer-events-auto absolute inset-x-0 bottom-0 flex flex-col items-center text-center"
            >
              <p className="font-display text-[clamp(1.55rem,6vw,2.2rem)] leading-snug tracking-tight text-ink">
                “Tickets are ready — nights are live.”
              </p>
              <Link
                href="/tickets"
                className="mt-4 rounded-full bg-green px-7 py-3 text-sm font-extrabold tracking-wide text-black transition hover:bg-orange"
              >
                  Book now · pay at venue
                </Link>
            </motion.div>

            <motion.div
              style={{ opacity: followOpacity, y: followY }}
              className="pointer-events-auto absolute inset-x-0 bottom-0 flex flex-col items-center text-center"
            >
              <p className="font-display text-[clamp(1.5rem,5.5vw,2.1rem)] leading-snug tracking-tight text-ink">
                “Follow along & find us.”
              </p>
              <div className="mt-4 flex w-full max-w-sm flex-col gap-2">
                <a
                  href={brand.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-full border border-line bg-bg-2/70 px-4 py-3 text-left backdrop-blur-sm transition hover:border-pink"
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
                  className="flex items-center gap-3 rounded-full border border-line bg-bg-2/70 px-4 py-3 text-left backdrop-blur-sm transition hover:border-blue"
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
            </motion.div>
          </div>

          <motion.p
            style={{ opacity: hintOpacity }}
            className="absolute inset-x-0 bottom-8 text-center text-[11px] font-bold tracking-[0.28em] text-muted uppercase"
          >
            Swipe up — I dive
          </motion.p>

          <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-2" aria-hidden>
            {[d0, d1, d2, d3].map((dot, i) => (
              <motion.span
                key={i}
                style={{ opacity: dot, scale: dot }}
                className="h-1.5 w-1.5 rounded-full bg-ink"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
