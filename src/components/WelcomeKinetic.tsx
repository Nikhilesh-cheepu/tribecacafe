"use client";

import { motion, useScroll, useTransform } from "framer-motion";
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

  const logoOpacity = useTransform(scrollYProgress, [0, 0.08, 0.18], [1, 1, 0]);
  const logoY = useTransform(scrollYProgress, [0, 0.18], [0, -24]);

  const helloOpacity = useTransform(scrollYProgress, [0, 0.12, 0.22], [1, 1, 0]);
  const cookOpacity = useTransform(scrollYProgress, [0.24, 0.32, 0.46, 0.52], [0, 1, 1, 0]);
  const ticketOpacity = useTransform(scrollYProgress, [0.5, 0.58, 0.7, 0.76], [0, 1, 1, 0]);
  const followOpacity = useTransform(scrollYProgress, [0.74, 0.82, 1], [0, 1, 1]);

  const d0 = useTransform(scrollYProgress, [0, 0.1, 0.22], [1, 1, 0.35]);
  const d1 = useTransform(scrollYProgress, [0.22, 0.35, 0.5], [0.35, 1, 0.35]);
  const d2 = useTransform(scrollYProgress, [0.5, 0.62, 0.74], [0.35, 1, 0.35]);
  const d3 = useTransform(scrollYProgress, [0.74, 0.88, 1], [0.35, 1, 1]);

  return (
    <div ref={trackRef} className="relative h-[220svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(236,64,122,0.14),transparent_55%),radial-gradient(ellipse_at_80%_70%,rgba(66,165,245,0.1),transparent_45%),radial-gradient(ellipse_at_15%_75%,rgba(124,179,66,0.1),transparent_40%)]" />
        </div>

        <div className="relative z-10 mx-auto flex h-full w-full max-w-lg flex-col px-6 pt-24 pb-8">
          <motion.div style={{ opacity: logoOpacity, y: logoY }} className="flex flex-col items-center">
            <Image
              src={brand.logoWhite}
              alt="Tribeca Cafe"
              width={96}
              height={144}
              priority
              className="h-16 w-auto md:h-20"
            />
            <h1 className="font-display mt-3 text-center text-[clamp(1.8rem,7vw,2.6rem)] leading-tight tracking-tight text-ink">
              Welcome to <span className="kinetic-gradient-text">Tribeca Cafe</span>
            </h1>
          </motion.div>

          <div className="relative mt-2 flex flex-1 flex-col items-center justify-center">
            <CafeGuide progress={scrollYProgress} />

            <div className="relative mt-1 min-h-[9.5rem] w-full">
              {/* Hello */}
              <motion.div
                style={{ opacity: helloOpacity }}
                className="absolute inset-x-0 top-0 text-center"
              >
                <p className="font-display text-[clamp(1.35rem,5vw,1.85rem)] leading-snug tracking-tight text-ink">
                  “Hey — glad you’re here.”
                </p>
                <p className="mt-2 text-sm font-semibold text-muted">Scroll with me.</p>
              </motion.div>

              {/* Cooking */}
              <motion.div
                style={{ opacity: cookOpacity }}
                className="absolute inset-x-0 top-0 text-center"
              >
                <p className="font-display text-[clamp(1.35rem,5vw,1.85rem)] leading-snug tracking-tight text-ink">
                  “The site is still <span className="kinetic-gradient-text">cooking</span>.”
                </p>
                <p className="mt-2 text-sm font-semibold text-muted">
                  Something warmer is on the stove.
                </p>
              </motion.div>

              {/* Tickets */}
              <motion.div
                style={{ opacity: ticketOpacity }}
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

              {/* Follow */}
              <motion.div
                style={{ opacity: followOpacity }}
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
                    className="flex items-center gap-3 rounded-full border border-line bg-bg-2/80 px-4 py-3 text-left transition hover:border-pink"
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
                    className="flex items-center gap-3 rounded-full border border-line bg-bg-2/80 px-4 py-3 text-left transition hover:border-blue"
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
