"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { brand } from "@/lib/brand";
import { ScrollReveal } from "./ScrollReveal";

const words = ["Welcome", "to", "Tribeca", "Cafe"];

export function WelcomeKinetic() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const logoY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const logoScale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);
  const orbY = useTransform(scrollYProgress, [0, 1], [0, 140]);

  return (
    <section ref={ref} className="relative min-h-[140svh] overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <motion.span
          style={{ y: orbY }}
          className="dot-float absolute top-[16%] left-[10%] h-3 w-3 rounded-full bg-green"
        />
        <span
          className="dot-float absolute top-[24%] right-[14%] h-3.5 w-3.5 rounded-full bg-pink"
          style={{ animationDelay: "0.4s" }}
        />
        <span
          className="dot-float absolute bottom-[40%] left-[18%] h-3 w-3 rounded-full bg-blue"
          style={{ animationDelay: "0.8s" }}
        />
        <span
          className="dot-float absolute right-[20%] bottom-[36%] h-4 w-4 rounded-full bg-orange"
          style={{ animationDelay: "1.1s" }}
        />
        <div className="scroll-orb absolute top-[30%] left-[8%] h-40 w-40 rounded-full bg-pink/15 blur-3xl" />
        <div className="scroll-orb absolute right-[6%] bottom-[28%] h-48 w-48 rounded-full bg-blue/15 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-lg flex-col items-center justify-center px-6 text-center">
        <motion.div style={{ y: logoY, scale: logoScale }} className="mb-8">
          <Image
            src={brand.logoWhite}
            alt="Tribeca Cafe"
            width={160}
            height={240}
            priority
            className="mx-auto h-36 w-auto drop-shadow-[0_0_40px_rgba(236,64,122,0.25)] md:h-44"
          />
        </motion.div>

        <h1 className="font-display text-[clamp(2.6rem,11vw,4rem)] leading-[1.05] tracking-tight">
          {words.map((word, i) => (
            <motion.span
              key={word}
              initial={{ opacity: 0, y: 28, rotate: -3 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ delay: 0.15 + i * 0.1, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className={`mr-[0.28em] inline-block ${i >= 2 ? "kinetic-gradient-text" : "text-ink"}`}
            >
              {word}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="mt-6 text-base font-semibold text-muted md:text-lg"
        >
          More updates launching soon.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.95, duration: 0.45 }}
          className="relative mt-10 inline-flex"
        >
          <span className="pulse-ring absolute inset-0 rounded-full bg-pink/40" aria-hidden />
          <Link
            href="/tickets"
            className="relative rounded-full bg-pink px-7 py-3.5 text-sm font-extrabold tracking-wide text-white shadow-[var(--shadow)] transition hover:bg-orange hover:text-black"
          >
            Grab weekend tickets
          </Link>
        </motion.div>
      </div>

      <div className="relative z-10 mx-auto max-w-lg px-6 pb-24">
        <ScrollReveal>
          <p className="text-center text-xs font-bold tracking-[0.28em] text-green uppercase">
            ESTD 2025 · Kompally
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.1} className="mt-4 text-center">
          <p className="font-display text-3xl tracking-tight text-ink md:text-4xl">
            Food · Music · Nights
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.18} className="mt-8 grid grid-cols-4 gap-3">
          {[
            { c: "bg-green", t: "Leaf" },
            { c: "bg-pink", t: "Live" },
            { c: "bg-blue", t: "Sound" },
            { c: "bg-orange", t: "Sun" },
          ].map((x) => (
            <div
              key={x.t}
              className="rounded-2xl border border-line bg-bg-2 p-4 text-center"
            >
              <span className={`mx-auto mb-2 block h-3 w-3 rounded-full ${x.c}`} />
              <span className="text-[11px] font-bold text-muted">{x.t}</span>
            </div>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
