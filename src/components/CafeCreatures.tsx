"use client";

import { motion } from "framer-motion";

export function CafeCreatures() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Coffee blob creature */}
      <motion.svg
        className="creature-wobble absolute left-[6%] top-[28%] h-28 w-28 opacity-80 md:h-36 md:w-36"
        viewBox="0 0 120 120"
        fill="none"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.85, scale: 1 }}
        transition={{ duration: 1.2, delay: 0.4 }}
      >
        <path
          d="M28 70c-8-18 4-42 28-46 22-4 42 12 40 34 10 2 18 12 14 24-4 14-22 18-38 16-18 10-42 2-44-12-1-8 2-12 0-16z"
          fill="#2a2118"
          stroke="#d4b06a"
          strokeWidth="1.5"
        />
        <ellipse cx="52" cy="58" rx="10" ry="14" fill="#d4b06a" opacity="0.35" />
        <circle cx="68" cy="52" r="4" fill="#f6f0e6" />
        <circle cx="82" cy="56" r="3.2" fill="#f6f0e6" />
        <path d="M64 68c4 4 12 4 16 0" stroke="#e85d3a" strokeWidth="2" strokeLinecap="round" />
        <path className="steam-line" d="M48 34c2-6 0-10 2-14" stroke="#c8bdb0" strokeWidth="2" strokeLinecap="round" />
        <path
          className="steam-line"
          d="M58 32c2-7 1-12 3-16"
          stroke="#c8bdb0"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ animationDelay: "0.6s" }}
        />
      </motion.svg>

      {/* Moth / night creature */}
      <motion.svg
        className="float-y absolute right-[8%] top-[22%] h-24 w-32 opacity-70 md:h-28 md:w-40"
        viewBox="0 0 160 100"
        fill="none"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 0.75, x: 0 }}
        transition={{ duration: 1.1, delay: 0.7 }}
        style={{ animationDelay: "0.8s" }}
      >
        <path
          d="M80 50c-18-28-48-34-62-20 10 18 28 28 62 28 34 0 52-10 62-28-14-14-44-8-62 20z"
          fill="#1a1410"
          stroke="#9a9084"
          strokeWidth="1.2"
        />
        <ellipse cx="52" cy="42" rx="18" ry="12" fill="#d4b06a" opacity="0.2" />
        <ellipse cx="108" cy="42" rx="18" ry="12" fill="#e85d3a" opacity="0.18" />
        <circle cx="76" cy="48" r="3" fill="#f6f0e6" />
        <circle cx="84" cy="48" r="3" fill="#f6f0e6" />
        <path d="M80 54v10" stroke="#c8bdb0" strokeWidth="1.5" />
      </motion.svg>

      {/* Cup creature bottom */}
      <motion.svg
        className="creature-wobble absolute bottom-[18%] right-[14%] hidden h-20 w-20 opacity-60 md:block"
        viewBox="0 0 80 80"
        fill="none"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 0.7 }}
        viewport={{ once: true }}
        style={{ animationDelay: "1.2s" }}
      >
        <path
          d="M18 28h36c2 0 4 2 4 4v22c0 10-8 18-18 18h-8c-10 0-18-8-18-18V32c0-2 2-4 4-4z"
          fill="#14110e"
          stroke="#d4b06a"
          strokeWidth="1.4"
        />
        <path d="M58 34h8c6 0 10 4 10 10s-4 10-10 10h-8" stroke="#d4b06a" strokeWidth="1.4" />
        <circle cx="32" cy="44" r="2.5" fill="#f6f0e6" />
        <circle cx="42" cy="44" r="2.5" fill="#f6f0e6" />
        <path d="M34 52c2 2 8 2 10 0" stroke="#e85d3a" strokeWidth="1.5" strokeLinecap="round" />
      </motion.svg>
    </div>
  );
}
