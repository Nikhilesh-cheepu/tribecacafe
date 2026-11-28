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
  const progress = useSpring(scrollYProgress, { stiffness: 75, damping: 20, mass: 0.45 });

  // Full-screen welcome copy first — fades as flight starts
  const helloOpacity = useTransform(progress, [0, 0.08, 0.13], [1, 1, 0]);
  const helloScale = useTransform(progress, [0, 0.13], [1, 0.92]);
  const helloY = useTransform(progress, [0, 0.13], [0, -40]);

  const cookOpacity = useTransform(progress, [0.28, 0.33, 0.48, 0.53], [0, 1, 1, 0]);
  const ticketOpacity = useTransform(progress, [0.52, 0.57, 0.68, 0.73], [0, 1, 1, 0]);
  const followOpacity = useTransform(progress, [0.76, 0.82, 1], [0, 1, 1]);

  const cookY = useTransform(progress, [0.28, 0.36], [40, 0]);
  const ticketY = useTransform(progress, [0.52, 0.6], [40, 0]);
  const followY = useTransform(progress, [0.76, 0.84], [40, 0]);

  const bgHello = useTransform(progress, [0, 0.12, 0.22], [1, 1, 0]);
  const bgCook = useTransform(progress, [0.18, 0.3, 0.48, 0.56], [0, 1, 1, 0]);
  const bgTickets = useTransform(progress, [0.5, 0.58, 0.7, 0.78], [0, 1, 1, 0]);
  const bgFollow = useTransform(progress, [0.72, 0.82, 1], [0, 1, 1]);

  const hintOpacity = useTransform(progress, [0, 0.06, 0.12], [1, 1, 0]);

  const d0 = useTransform(progress, [0, 0.1, 0.2], [1, 1, 0.3]);
  const d1 = useTransform(progress, [0.25, 0.4, 0.5], [0.3, 1, 0.3]);
  const d2 = useTransform(progress, [0.5, 0.62, 0.72], [0.3, 1, 0.3]);
  const d3 = useTransform(progress, [0.75, 0.88, 1], [0.3, 1, 1]);

  return (
    <div ref={trackRef} className="relative h-[260svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <motion.div
            style={{ opacity: bgHello }}
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(236,64,122,0.32),transparent_55%),radial-gradient(ellipse_at_20%_80%,rgba(124,179,66,0.14),transparent_45%),linear-gradient(180deg,#000_0%,#140810_100%)]"
          />
          <motion.div
            style={{ opacity: bgCook }}
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_35%,rgba(255,167,38,0.34),transparent_50%),radial-gradient(ellipse_at_80%_70%,rgba(236,64,122,0.14),transparent_45%),linear-gradient(180deg,#000_0%,#1a1006_100%)]"
          />
          <motion.div
            style={{ opacity: bgTickets }}
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_45%_30%,rgba(124,179,66,0.32),transparent_52%),radial-gradient(ellipse_at_15%_75%,rgba(66,165,245,0.12),transparent_40%),linear-gradient(180deg,#000_0%,#07140a_100%)]"
          />
          <motion.div
            style={{ opacity: bgFollow }}
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_28%,rgba(66,165,245,0.32),transparent_52%),radial-gradient(ellipse_at_25%_78%,rgba(236,64,122,0.16),transparent_42%),linear-gradient(180deg,#000_0%,#07101a_100%)]"
          />
        </div>

        {/* Creature flies full-screen; text sits under / around */}
        <div className="relative z-10 flex h-full flex-col px-5 pt-20 pb-8 md:px-8">
          <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center">
            <CafeGuide progress={scrollYProgress} />

            {/* Stage 1 — full-screen welcome (no logo; nav already has it) */}
            <motion.div
              style={{ opacity: helloOpacity, y: helloY, scale: helloScale }}
              className="pointer-events-none absolute inset-x-0 bottom-[12%] z-20 px-2 text-center md:bottom-[14%]"
            >
              <h1 className="font-display text-[clamp(2.8rem,12vw,4.6rem)] leading-[0.95] tracking-tight text-ink">
                Welcome to
                <br />
                <span className="kinetic-gradient-text">Tribeca</span>
              </h1>
              <p className="font-display mt-4 text-[clamp(1.35rem,5vw,1.9rem)] tracking-tight text-ink/90">
                Glad you’re here.
              </p>
            </motion.div>

            {/* Later stops — settle copy */}
            <div className="pointer-events-none absolute inset-x-0 bottom-[10%] z-20 mx-auto w-full max-w-md px-2 md:bottom-[12%]">
              <motion.div
                style={{ opacity: cookOpacity, y: cookY }}
                className="absolute inset-x-0 bottom-0 text-center"
              >
                <p className="font-display text-[clamp(1.6rem,6vw,2.2rem)] leading-snug tracking-tight text-ink">
                  “The site is still <span className="kinetic-gradient-text">cooking</span>.”
                </p>
                <p className="mt-2 text-sm font-semibold text-muted">
                  Something warmer is on the stove.
                </p>
              </motion.div>

              <motion.div
                style={{ opacity: ticketOpacity, y: ticketY }}
                className="pointer-events-auto absolute inset-x-0 bottom-0 flex flex-col items-center text-center"
              >
                <p className="font-display text-[clamp(1.6rem,6vw,2.2rem)] leading-snug tracking-tight text-ink">
                  “Tickets are ready — nights are live.”
                </p>
                <Link
                  href="/tickets"
                  className="mt-4 rounded-full bg-green px-7 py-3 text-sm font-extrabold tracking-wide text-black transition hover:bg-orange"
                >
                  Book now
                </Link>
              </motion.div>

              <motion.div
                style={{ opacity: followOpacity, y: followY }}
                className="pointer-events-auto absolute inset-x-0 bottom-0 flex flex-col items-center text-center"
              >
                <p className="font-display text-[clamp(1.55rem,5.5vw,2.1rem)] leading-snug tracking-tight text-ink">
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
          </div>

          <motion.p
            style={{ opacity: hintOpacity }}
            className="pb-1 text-center text-[11px] font-bold tracking-[0.28em] text-muted uppercase"
          >
            Swipe up — I fly
          </motion.p>

          <div className="flex items-center justify-center gap-2 pb-1" aria-hidden>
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
