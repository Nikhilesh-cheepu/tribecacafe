"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const nights = [
  { label: "Folk Night", sub: "Sat 5 Dec", tone: "brass" as const },
  { label: "Sundowner", sub: "Sun 6 Dec", tone: "ember" as const },
];

export function EventsPulse() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const x = useTransform(scrollYProgress, [0, 1], [60, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.4], [0, 1]);

  return (
    <section ref={ref} className="relative border-y border-line px-5 py-20 md:px-8 md:py-28">
      <motion.div style={{ x, opacity }} className="mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <p className="mb-3 text-xs tracking-[0.3em] text-muted uppercase">This weekend</p>
          <h2 className="font-display kinetic-title text-[clamp(2.2rem,6vw,4rem)] text-ink">
            Two nights.
            <br />
            One cafe.
          </h2>
        </div>

        <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
          {nights.map((n, i) => (
            <motion.div
              key={n.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 * i, duration: 0.6 }}
              className="relative overflow-hidden rounded-[1.4rem] border border-line bg-bg-2 p-6"
            >
              <div
                className={`absolute -right-6 -bottom-8 h-28 w-28 rounded-full blur-2xl ${
                  n.tone === "brass" ? "bg-brass/20" : "bg-ember/25"
                }`}
              />
              <p className="relative font-display text-3xl tracking-tight text-ink">{n.label}</p>
              <p className="relative mt-2 text-sm text-muted">{n.sub}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
