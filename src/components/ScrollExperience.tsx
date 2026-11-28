"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { brand } from "@/lib/brand";
import { GoogleMapsIcon, InstagramIcon } from "./BrandIcons";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Apple-style scroll-driven Tribeca experience.
 * Scroll position owns the playhead (scrub) — forward and reverse.
 */
export function ScrollExperience() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const reduce = Boolean(ctx.conditions?.reduce);
          if (reduce) {
            gsap.set(
              [
                ".sx-crest",
                ".sx-copy",
                ".sx-orb",
                ".sx-ticket",
                ".sx-line",
                ".sx-social",
                ".sx-progress-fill",
              ],
              { clearProps: "all", opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 },
            );
            gsap.set(".sx-copy", { opacity: 1, position: "relative", inset: "auto" });
            gsap.set(".sx-stage", { height: "auto", overflow: "visible" });
            gsap.set(".sx-pin", { height: "auto" });
            return;
          }

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: ".sx-pin",
              start: "top top",
              end: () => `+=${Math.round(window.innerHeight * 4.2)}`,
              pin: true,
              scrub: 0.65,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // —— Chapter 0: crest arrives (product focus)
          tl.fromTo(
            ".sx-crest",
            { scale: 2.4, y: 80, opacity: 0.35, filter: "blur(8px)" },
            { scale: 1.15, y: -40, opacity: 1, filter: "blur(0px)", duration: 1.2 },
            0,
          );
          tl.fromTo(".sx-orb", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 0.9, duration: 1.2, stagger: 0.08 }, 0);
          tl.fromTo(".sx-line", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0.2);
          tl.fromTo(
            ".sx-copy-intro",
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 0.8 },
            0.4,
          );

          // —— Chapter 1: Welcome (crest rises, type takes stage)
          tl.to(".sx-copy-intro", { opacity: 0, y: -30, duration: 0.5 }, 1.2);
          tl.to(".sx-crest", { scale: 0.72, y: -160, x: 0, duration: 1 }, 1.2);
          tl.to(".sx-orb-g", { x: -120, y: 80, scale: 1.3, duration: 1 }, 1.2);
          tl.to(".sx-orb-p", { x: 140, y: -60, scale: 1.2, duration: 1 }, 1.2);
          tl.to(".sx-orb-b", { x: -80, y: 160, duration: 1 }, 1.2);
          tl.to(".sx-orb-o", { x: 100, y: 140, duration: 1 }, 1.2);
          tl.fromTo(
            ".sx-copy-welcome",
            { opacity: 0, y: 60, filter: "blur(6px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9 },
            1.35,
          );

          // —— Chapter 2: Cooking (warm wash, crest drifts left)
          tl.to(".sx-copy-welcome", { opacity: 0, y: -40, duration: 0.55 }, 2.3);
          tl.to(".sx-wash", { backgroundColor: "rgba(255,167,38,0.14)", duration: 0.9 }, 2.3);
          tl.to(".sx-crest", { x: -28, y: -40, scale: 0.85, rotate: -8, duration: 1 }, 2.3);
          tl.to(".sx-orb-o", { scale: 2.2, opacity: 1, x: 40, y: 20, duration: 1 }, 2.3);
          tl.to(".sx-orb-p", { scale: 1.6, x: -40, y: 100, duration: 1 }, 2.3);
          tl.fromTo(
            ".sx-copy-cook",
            { opacity: 0, y: 50, filter: "blur(6px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.85 },
            2.45,
          );
          tl.fromTo(
            ".sx-steam",
            { opacity: 0, y: 30, scale: 0.6 },
            { opacity: 0.85, y: -20, scale: 1, duration: 1, stagger: 0.1 },
            2.4,
          );

          // —— Chapter 3: Tickets (split — crest left, tickets scrub in right)
          tl.to(".sx-copy-cook", { opacity: 0, y: -36, duration: 0.5 }, 3.35);
          tl.to(".sx-steam", { opacity: 0, y: -60, duration: 0.5 }, 3.35);
          tl.to(".sx-wash", { backgroundColor: "rgba(124,179,66,0.12)", duration: 0.8 }, 3.35);
          tl.to(".sx-crest", { x: () => (window.innerWidth < 768 ? 0 : -160), y: -20, scale: 0.55, rotate: 0, duration: 1 }, 3.35);
          tl.to(".sx-orb-g", { scale: 1.8, opacity: 0.7, duration: 1 }, 3.35);
          tl.fromTo(
            ".sx-copy-tickets",
            { opacity: 0, x: -40 },
            { opacity: 1, x: 0, duration: 0.7 },
            3.5,
          );
          tl.fromTo(
            ".sx-ticket",
            { opacity: 0, x: 120, rotate: 18, scale: 0.8 },
            { opacity: 1, x: 0, rotate: (i: number) => (i - 1) * 8, scale: 1, duration: 0.9, stagger: 0.12 },
            3.55,
          );

          // —— Chapter 4: Find us
          tl.to(".sx-copy-tickets", { opacity: 0, y: -30, duration: 0.45 }, 4.5);
          tl.to(".sx-ticket", { opacity: 0, y: -40, scale: 0.9, duration: 0.5, stagger: 0.05 }, 4.5);
          tl.to(".sx-wash", { backgroundColor: "rgba(66,165,245,0.14)", duration: 0.8 }, 4.5);
          tl.to(".sx-crest", { x: 0, y: -120, scale: 0.48, duration: 0.9 }, 4.5);
          tl.fromTo(
            ".sx-copy-find",
            { opacity: 0, y: 40, filter: "blur(6px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8 },
            4.65,
          );
          tl.fromTo(
            ".sx-social",
            { opacity: 0, y: 30, scale: 0.96 },
            { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.12 },
            4.8,
          );

          // Progress bar scrubbed across whole timeline
          tl.fromTo(".sx-progress-fill", { scaleX: 0 }, { scaleX: 1, duration: tl.duration() }, 0);

          // Chapter dots via opacity keyed to progress — simple scrubbed fades
          tl.to(".sx-dot-0", { opacity: 1, duration: 0.01 }, 0);
          tl.to(".sx-dot-0", { opacity: 0.3, duration: 0.2 }, 1.1);
          tl.to(".sx-dot-1", { opacity: 1, duration: 0.2 }, 1.2);
          tl.to(".sx-dot-1", { opacity: 0.3, duration: 0.2 }, 2.2);
          tl.to(".sx-dot-2", { opacity: 1, duration: 0.2 }, 2.3);
          tl.to(".sx-dot-2", { opacity: 0.3, duration: 0.2 }, 3.3);
          tl.to(".sx-dot-3", { opacity: 1, duration: 0.2 }, 3.4);
          tl.to(".sx-dot-3", { opacity: 0.3, duration: 0.2 }, 4.4);
          tl.to(".sx-dot-4", { opacity: 1, duration: 0.2 }, 4.5);
        },
      );

      document.fonts.ready.then(() => ScrollTrigger.refresh());
    },
    { scope: root },
  );

  return (
    <div ref={root} className="sx relative bg-bg text-ink">
      <div className="sx-pin relative h-[100svh] w-full overflow-hidden">
        <div className="sx-wash pointer-events-none absolute inset-0 bg-[rgba(236,64,122,0.1)] transition-colors" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(255,255,255,0.04),transparent_55%)]" />

        <div className="sx-stage relative mx-auto flex h-full max-w-6xl flex-col px-5 pt-24 pb-10 md:px-10">
          {/* Progress */}
          <div className="absolute inset-x-5 top-[4.75rem] z-30 h-px overflow-hidden rounded-full bg-line md:inset-x-10">
            <div className="sx-progress-fill h-full origin-left scale-x-0 bg-gradient-to-r from-green via-pink to-blue" />
          </div>

          {/* Floating brand orbs — scrubbed like product light */}
          <span className="sx-orb sx-orb-g absolute top-[28%] left-[12%] h-24 w-24 rounded-full bg-green/30 blur-2xl md:h-36 md:w-36" />
          <span className="sx-orb sx-orb-p absolute top-[22%] right-[14%] h-28 w-28 rounded-full bg-pink/30 blur-2xl md:h-40 md:w-40" />
          <span className="sx-orb sx-orb-b absolute bottom-[24%] left-[20%] h-20 w-20 rounded-full bg-blue/25 blur-2xl md:h-32 md:w-32" />
          <span className="sx-orb sx-orb-o absolute right-[18%] bottom-[28%] h-24 w-24 rounded-full bg-orange/30 blur-2xl md:h-36 md:w-36" />

          {/* Steam accents for cooking chapter */}
          <span className="sx-steam absolute top-[42%] left-[46%] h-3 w-3 rounded-full bg-orange/80 opacity-0" />
          <span className="sx-steam absolute top-[38%] left-[50%] h-2.5 w-2.5 rounded-full bg-pink/70 opacity-0" />
          <span className="sx-steam absolute top-[34%] left-[48%] h-2 w-2 rounded-full bg-blue/70 opacity-0" />

          {/* Crest = product */}
          <div className="sx-crest absolute top-[18%] left-1/2 z-20 w-[min(42vw,220px)] -translate-x-1/2 md:top-[16%] md:w-[240px]">
            <Image
              src={brand.logoWhite}
              alt=""
              width={240}
              height={360}
              priority
              className="h-auto w-full drop-shadow-[0_30px_80px_rgba(236,64,122,0.35)]"
            />
          </div>

          <div className="sx-line absolute top-[52%] left-1/2 z-10 h-px w-[min(70vw,420px)] origin-center -translate-x-1/2 scale-x-0 bg-gradient-to-r from-transparent via-white/40 to-transparent" />

          {/* Copy layers — absolute, scrubbed opacity */}
          <div className="sx-copy sx-copy-intro absolute inset-x-5 bottom-[18%] z-20 text-center md:inset-x-10">
            <p className="text-[11px] font-bold tracking-[0.35em] text-muted uppercase">
              Kompally · ESTD 2025
            </p>
            <p className="font-display mt-3 text-[clamp(1.2rem,3vw,1.6rem)] tracking-tight text-muted">
              Scroll to enter
            </p>
          </div>

          <div className="sx-copy sx-copy-welcome pointer-events-none absolute inset-x-5 bottom-[14%] z-20 text-center opacity-0 md:inset-x-10">
            <h1 className="font-display text-[clamp(3rem,13vw,5.5rem)] leading-[0.92] tracking-tight">
              Welcome to
              <br />
              <span className="kinetic-gradient-text">Tribeca</span>
            </h1>
            <p className="font-display mt-5 text-[clamp(1.35rem,4vw,2rem)] text-ink/85">
              Glad you’re here.
            </p>
          </div>

          <div className="sx-copy sx-copy-cook pointer-events-none absolute inset-x-5 bottom-[16%] z-20 text-center opacity-0 md:inset-x-10 md:bottom-[18%]">
            <p className="text-[11px] font-bold tracking-[0.3em] text-orange uppercase">In progress</p>
            <h2 className="font-display mt-3 text-[clamp(2.2rem,9vw,4rem)] leading-[1.05] tracking-tight">
              The site is still
              <br />
              <span className="kinetic-gradient-text">cooking</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm font-semibold text-muted md:text-base">
              Something warmer is on the stove. Nights, food, music — plating soon.
            </p>
          </div>

          <div className="sx-copy sx-copy-tickets pointer-events-none absolute inset-x-5 bottom-[8%] z-20 opacity-0 md:inset-x-10 md:bottom-[12%]">
            <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 md:flex-row md:items-end md:justify-between">
              <div className="pointer-events-auto max-w-md text-center md:text-left">
                <p className="text-[11px] font-bold tracking-[0.3em] text-green uppercase">
                  Nights are live
                </p>
                <h2 className="font-display mt-3 text-[clamp(2rem,7vw,3.4rem)] leading-[1.05] tracking-tight">
                  Tickets ready.
                  <br />
                  Pay at the venue.
                </h2>
                <p className="mt-3 text-sm font-semibold text-muted">
                  Folk Night · Sundowner · Weekend. Book now — we keep your number for follow-up.
                </p>
                <Link
                  href="/tickets"
                  className="mt-6 inline-flex rounded-full bg-green px-7 py-3.5 text-sm font-extrabold tracking-wide text-black transition hover:bg-orange"
                >
                  Book now · pay at venue
                </Link>
              </div>

              <div className="relative flex h-44 w-full max-w-xs items-center justify-center md:h-52">
                {[
                  { label: "FOLK", accent: "bg-pink", rot: "-12deg" },
                  { label: "WEEK", accent: "bg-orange", rot: "0deg" },
                  { label: "SUN", accent: "bg-blue", rot: "12deg" },
                ].map((t, i) => (
                  <div
                    key={t.label}
                    className={`sx-ticket absolute h-40 w-28 rounded-2xl border border-white/20 bg-[#151515] p-3 shadow-[0_20px_50px_rgba(0,0,0,0.45)] opacity-0 md:h-44 md:w-32`}
                    style={{ transform: `rotate(${t.rot}) translateX(${(i - 1) * 28}px)` }}
                  >
                    <div className={`h-2 w-full rounded-full ${t.accent}`} />
                    <p className="font-display mt-6 text-center text-lg tracking-wide text-ink">
                      {t.label}
                    </p>
                    <p className="mt-2 text-center text-[10px] font-bold tracking-[0.2em] text-muted uppercase">
                      Tribeca
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="sx-copy sx-copy-find pointer-events-none absolute inset-x-5 bottom-[12%] z-20 text-center opacity-0 md:inset-x-10">
            <p className="text-[11px] font-bold tracking-[0.3em] text-blue uppercase">Meanwhile</p>
            <h2 className="font-display mt-3 text-[clamp(2rem,8vw,3.6rem)] leading-[1.05] tracking-tight">
              Follow along.
              <br />
              Find the table.
            </h2>
            <div className="pointer-events-auto mx-auto mt-8 flex max-w-md flex-col gap-3">
              <a
                href={brand.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sx-social flex items-center gap-3 rounded-full border border-line bg-bg-2/70 px-5 py-4 text-left opacity-0 backdrop-blur-sm transition hover:border-pink"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pink text-white">
                  <InstagramIcon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-extrabold">Instagram</span>
                  <span className="block text-xs font-semibold text-muted">{brand.instagramHandle}</span>
                </span>
              </a>
              <a
                href={brand.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sx-social flex items-center gap-3 rounded-full border border-line bg-bg-2/70 px-5 py-4 text-left opacity-0 backdrop-blur-sm transition hover:border-blue"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white">
                  <GoogleMapsIcon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-extrabold">Find us on Google</span>
                  <span className="block text-xs font-semibold text-muted">Kompally · Ruby Block</span>
                </span>
              </a>
              <a
                href={brand.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sx-social text-sm font-bold text-green opacity-0"
              >
                WhatsApp {brand.phoneDisplay} →
              </a>
            </div>
          </div>

          {/* Chapter dots */}
          <div className="absolute inset-x-0 bottom-5 z-30 flex items-center justify-center gap-2" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={`sx-dot-${i} h-1.5 w-1.5 rounded-full bg-ink opacity-30`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
