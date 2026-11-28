"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

export function LiquidField() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y1 = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.35]);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <motion.div style={{ opacity }} className="absolute inset-0">
        <motion.div
          style={{ y: y1 }}
          className="liquid-orb absolute -left-[12%] top-[-8%] h-[55vh] w-[55vw] max-w-[720px] bg-[radial-gradient(circle_at_30%_30%,#3a2a1c_0%,#1a1410_55%,transparent_75%)] opacity-90"
        />
        <motion.div
          style={{ y: y2 }}
          className="liquid-orb absolute right-[-10%] top-[12%] h-[48vh] w-[48vw] max-w-[640px] bg-[radial-gradient(circle_at_60%_40%,#c48a3a55_0%,#2a1a12_50%,transparent_72%)] opacity-80"
          // staggered morph
        />
        <div
          className="liquid-orb absolute bottom-[-10%] left-[20%] h-[40vh] w-[40vw] max-w-[520px] bg-[radial-gradient(circle_at_50%_50%,#e85d3a33_0%,#120e0c_60%,transparent_80%)] opacity-70"
          style={{ animationDelay: "-4s" }}
        />
      </motion.div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,#080706_92%)]" />
    </div>
  );
}
