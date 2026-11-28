"use client";

import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import Image from "next/image";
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
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 24, mass: 0.5 });

  const logoOpacity = useTransform(progress, [0, 0.1, 0.18], [1, 1, 0]);
  const logoY = useTransform(progress, [0, 0.18], [0, -28]);

  const helloOpacity = useTransform(progress, [0, 0.12, 0.18], [1, 1, 0]);
  const cookOpacity = useTransform(progress, [0.26, 0.32, 0.42, 0.48], [0, 1, 1, 0]);
  const ticketOpacity = useTransform(progress, [0.54, 0.6, 0.68, 0.74], [0, 1, 1, 0]);
  const followOpacity = useTransform(progress, [0.8, 0.86, 1], [0, 1, 1]);

  const helloY = useTransform(progress, [0, 0.18], [0, 16]);
  const cookY = useTransform(progress, [0.26, 0.48], [18, 0]);
  const ticketY = useTransform(progress, [0.54, 0.74], [18, 0]);
  const followY = useTransform(progress, [0.8, 1], [18, 0]);

  // Stage wash backgrounds
  const bgHello = useTransform(progress, [0, 0.16, 0.24], [1, 1, 0]);
  const bgCook = useTransform(progress, [0.2, 0.3, 0.46, 0.54], [0, 1, 1, 0]);
  const bgTickets = useTransform(progress, [0.48, 0.58, 0.7, 0.78], [0, 1, 1, 0]);
  const bgFollow = useTransform(progress, [0.74, 0.84, 1], [0, 1, 1]);

  const d0 = useTransform(progress, [0, 0.12, 0.22], [1, 1, 0.3]);
  const d1 = useTransform(progress, [0.22, 0.36, 0.5], [0.3, 1, 0.3]);
  const d2 = useTransform(progress, [0.5, 0.64, 0.76], [0.3, 1, 0.3]);
  const d3 = useTransform(progress, [0.76, 0.9, 1], [0.3, 1, 1]);

  return (
    <div ref={trackRef} className="relative h-[240svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <motion.div
            style={{ opacity: bgHello }}
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_15%,rgba(236,64,122,0.28),transparent_55%),radial-gradient(ellipse_at_20%_80%,rgba(124,179,66,0.12),transparent_45%),linear-gradient(180deg,#000_0%,#12080e_100%)]"
          />
          <motion.div
            style={{ opacity: bgCook }}
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_25%,rgba(255,167,38,0.32),transparent_50%),radial-gradient(ellipse_at_80%_70%,rgba(236,64,122,0.14),transparent_45%),linear-gradient(180deg,#000_0%,#1a1006_100%)]"
          />
          <motion.div
            style={{ opacity: bgTickets }}
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_45%_20%,rgba(124,179,66,0.3),transparent_52%),radial-gradient(ellipse_at_15%_75%,rgba(66,165,245,0.12),transparent_40%),linear-gradient(180deg,#000_0%,#07140a_100%)]"
          />
          <motion.div
            style={{ opacity: bgFollow }}
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_18%,rgba(66,165,245,0.3),transparent_52%),radial-gradient(ellipse_at_25%_78%,rgba(236,64,122,0.16),transparent_42%),linear-gradient(180deg,#000_0%,#07101a_100%)]"
          />
        </div>

        <div className="relative z-10 mx-auto flex h-full w-full max-w-lg flex-col px-6 pt-24 pb-8">
          <motion.div style={{ opacity: logoOpacity, y: logoY }} className="flex flex-col items-center">
            <Image
              src={brand.logoWhite}
              alt="Tribeca Cafe"
              width={96}
              height={144}
              priority
              className="h-14 w-auto md:h-16"
            />
            <h1 className="font-display mt-2 text-center text-[clamp(1.7rem,6.5vw,2.4rem)] leading-tight tracking-tight text-ink">
              Welcome to <span className="kinetic-gradient-text">Tribeca Cafe</span>
            </h1>
          </motion.div>

          <div className="relative mt-1 flex flex-1 flex-col items-center justify-center">
            <CafeGuide progress={scrollYProgress} />

            <div className="relative mt-1 min-h-[10rem] w-full">
              <motion.div
                style={{ opacity: helloOpacity, y: helloY }}
                className="absolute inset-x-0 top-0 text-center"
              >
                <p className="font-display text-[clamp(1.35rem,5vw,1.85rem)] leading-snug tracking-tight text-ink">
                  “Hey — glad you’re here.”
                </p>
                <p className="mt-2 text-sm font-semibold text-muted">Scroll — I’ll hop with you.</p>
              </motion.div>

              <motion.div
                style={{ opacity: cookOpacity, y: cookY }}
                className="absolute inset-x-0 top-0 text-center"
              >
                <p className="font-display text-[clamp(1.35rem,5vw,1.85rem)] leading-snug tracking-tight text-ink">
                  “The site is still <span className="kinetic-gradient-text">cooking</span>.”
                </p>
                <p className="mt-2 text-sm font-semibold text-muted">
                  Something warmer is on the stove.
                </p>
              </motion.div>

              <motion.div
                style={{ opacity: ticketOpacity, y: ticketY }}
                className="absolute inset-x-0 top-0 flex flex-col items-center text-center"
              >
                <p className="font-display text-[clamp(1.35rem,5vw,1.85rem)] leading-snug tracking-tight text-ink">
                  “Tickets are ready — nights are live.”
                </p>
                <Link
                  href="/tickets"
                  className="mt-4 rounded-full bg-green px-7 py-3 text-sm font-extrabold tracking-wide text-black transition hover:bg-orange"
                >
                  Book now
                </Link>
                <p className="mt-2 text-[11px] font-bold tracking-wide text-muted">
                  From ₹299 · Weekend ₹499
                </p>
              </motion.div>

              <motion.div
                style={{ opacity: followOpacity, y: followY }}
                className="absolute inset-x-0 top-0 flex flex-col items-center text-center"
              >
                <p className="font-display text-[clamp(1.35rem,5vw,1.85rem)] leading-snug tracking-tight text-ink">
                  “Until then — follow along & find us.”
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

          <div className="flex items-center justify-center gap-2 pb-2" aria-hidden>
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
